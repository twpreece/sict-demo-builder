// Footprint cloner. Everything an agent owns in SICT (lifecycle, risk, value, monitor and security rows) is copied from its donor agent
// with ids, owners and dates remapped. Self-contained on purpose: the engine runs it inside this app for tables other apps may write to,
// and pastes this exact source into a global-scope script for the tables the product locks (sessions, traces, spans, security).
var AictFootprint = Class.create();
AictFootprint.prototype = {
    initialize: function () {},

    run: function (cfg, onInsert) {
        var res = { specs: {}, errors: [], maps: {} }, dcache = {};
        var SKIP = /^sys_(id|created_on|created_by|updated_on|updated_by|mod_count|tags|class_path|class_name)$|^number$|^task_effective_number$|^asset_tag$|^object_id$|^serial_number$|^unique_identifier$/;
        var DATE = { glide_date_time: 1, glide_date: 1, due_date: 1 };
        function dict(table) {
            if (dcache[table]) return dcache[table];
            var m = {}, t = table, guard = 0;
            while (t && guard++ < 12) {
                var d = new GlideRecord('sys_dictionary'); d.addQuery('name', t); d.addNotNullQuery('element'); d.query();
                while (d.next()) { var el = d.getValue('element'); if (!m[el]) m[el] = { type: String(d.getValue('internal_type')), ref: String(d.getValue('reference') || '') }; }
                var o = new GlideRecord('sys_db_object'); o.addQuery('name', t); o.setLimit(1); o.query();
                t = (o.next() && o.getValue('super_class')) ? String(o.super_class.name) : '';
            }
            return (dcache[table] = m);
        }
        function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h; }
        function shift(v, type, delta) { var g = new GlideDateTime(); g.setValue(type === 'glide_date' ? v + ' 00:00:00' : v); g.setNumericValue(g.getNumericValue() + delta); return type === 'glide_date' ? g.getDate().getValue() : g.getValue(); }
        function ms(v, type) { var g = new GlideDateTime(); g.setValue(type === 'glide_date' ? v + ' 00:00:00' : v); return g.getNumericValue(); }
        function fresh(ag, v) {
            ag.text = ag.text || {}; if (ag.text[v]) return ag.text[v];
            var hex = '', out; for (var i = 0; i < 64; i++) hex += Math.floor(Math.random() * 16).toString(16);   // GUIDs made back to back share long prefixes, so use real randomness
            if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) out = hex.substr(0, 8) + '-' + hex.substr(8, 4) + '-' + hex.substr(12, 4) + '-' + hex.substr(16, 4) + '-' + hex.substr(20, 12);
            else { out = hex; while (out.length < v.length) out += hex; out = out.substr(0, v.length); }
            return (ag.text[v] = out);
        }
        var okCache = {};
        function refOk(ref, id) { var k = ref + '|' + id; if (okCache[k] === undefined) { var g = new GlideRecord(ref); okCache[k] = g.isValid() && g.get(id); } return okCache[k]; }
        // Seed pack mode: rows come from the pack shipped with the app instead of from donor agents on the instance.
        function packTables(ag, group) { return cfg.packs ? ((group === 'security' ? cfg.packs.security : cfg.packs[ag.tier]) || {}).tables || {} : null; }
        function packRows(ag, spec, byId, q, key, parents) {
            var T = packTables(ag, spec.group), rows = (T && (T[spec.t] || (spec.srcT && T[spec.srcT]))) || [], set = {}; if (!byId) parents.forEach(function (x) { set[x] = 1; });
            return rows.filter(function (r) { return byId ? r[q] === key : set[r[q]]; });
        }
        // In seed-pack mode every row of an agent moves by the same amount, so a trace still falls inside its session's time window.
        var pdCache = {};
        function packDelta(ag, group) {
            var key = (group === 'security' ? 'security' : ag.tier);
            if (pdCache[key] === undefined) {
                var T = packTables(ag, group) || {}, top = 0;
                Object.keys(T).forEach(function (t) { var dd2 = dict(t); (T[t] || []).forEach(function (r) { Object.keys(r).forEach(function (f) { if (dd2[f] && DATE[dd2[f].type] && r[f]) { var m = ms(r[f], dd2[f].type); if (m > top) top = m; } }); }); });
                var target = cfg.nowMs - 2 * 86400000;   // product reports run up to yesterday: keep every row inside the "last 30 days" window
                pdCache[key] = (top && target > top) ? target - top : 0;
            }
            return pdCache[key];
        }
        function packRow(ag, table, id) { var out = null; ['core', 'security'].forEach(function (g) { var T = packTables(ag, g === 'core' ? 'core' : 'security'); (T && T[table] || []).forEach(function (r) { if (r.sys_id === id) out = r; }); }); return out; }
        function donorName(ag, v) {
            if (!cfg.packs) return false;
            if (!ag.dnames) { ag.dnames = {}; ['core', 'security'].forEach(function (g) { var T = packTables(ag, g), a = T && T.alm_ai_system_digital_asset && T.alm_ai_system_digital_asset[0]; if (a && a.display_name) ag.dnames[a.display_name] = 1; var s = T && T.sn_grc_ai_gov_ai_system && T.sn_grc_ai_gov_ai_system[0]; if (s && s.name) ag.dnames[s.name] = 1; }); }
            return !!ag.dnames[v];
        }
        function fill(dst, table, vals, ag, delta, ownFields) {
            var dd = dict(table);
            Object.keys(vals).forEach(function (f) {
                var e = dd[f]; if (!e) return; var v = vals[f];
                if (e.ref && e.type === 'reference') {
                    if (ag.map[v]) v = ag.map[v];
                    else if (e.ref === 'sys_user') { if (ag.people.length) v = ag.people[hash(f + ag.name + v) % ag.people.length]; }
                    else if (ownFields && ownFields[f]) { var c = cloneOne(e.ref, v, ag, delta); if (c) { ag.map[v] = c; v = c; } }
                    else if (cfg.packs && !refOk(e.ref, v)) return;   // a record from the source instance that does not exist here: leave the field empty
                } else if (!e.ref && f === 'governance_id') { v = ag.ids.G || v;   // plain-text copy of the governance record id: always this agent's own
                } else if (!e.ref && typeof v === 'string' && donorName(ag, v)) { v = ag.name;   // denormalised copies of the donor agent's display name
                } else if (/(^|_)(otel|span|trace)_id$/.test(f) && e.type !== 'reference') { v = fresh(ag, v);   // ids that must be unique per record, kept consistent between linked rows
                } else if (!e.ref && ag.map[v]) { v = ag.map[v];   // plain-text columns that hold one of the copied record ids (e.g. governance_id)
                } else if (e.type === 'document_id' && ownFields && ownFields[f] && vals[ownFields[f]] && !ag.map[v]) {   // a record this agent owns outright (e.g. its own AI tool), whose table is named in a sibling column
                    var oc = cloneOne(vals[ownFields[f]], v, ag, delta, true); if (oc) { ag.map[v] = oc; v = oc; } else return;
                } else if (e.type === 'document_id' && ag.map[v]) { v = ag.map[v];
                } else if (DATE[e.type] && delta) {
                    v = shift(v, e.type, delta);
                    if (/due|expect|deadline/.test(f) && ms(v, e.type) < cfg.nowMs + 86400000) v = shift(v, e.type, cfg.nowMs + 7 * 86400000 - ms(v, e.type));   // due dates must stay in the future
                }
                dst.setValue(f, v);
            });
            return dst;
        }
        function build(table, vals, ag, delta, ownFields) { var dst = new GlideRecord(table); dst.initialize(); return fill(dst, table, vals, ag, delta, ownFields); }
        function cloneOne(table, id, ag, delta, keepName) {
            var vals = {}, dd;
            var prow = cfg.packs ? packRow(ag, table, id) : null;
            if (prow) { dd = dict(table); Object.keys(prow).forEach(function (f) { if (dd[f] && !SKIP.test(f) && dd[f].type !== 'collection') vals[f] = prow[f]; }); }
            else {
                var src = new GlideRecord(table); if (!src.get(id)) return '';
                var cls = src.getValue('sys_class_name'); if (cls && cls !== table && new GlideRecord(cls).isValid()) { table = cls; src = new GlideRecord(table); if (!src.get(id)) return ''; }
                dd = dict(table);
                Object.keys(dd).forEach(function (f) { if (SKIP.test(f) || dd[f].type === 'collection') return; var v = src.getValue(f); if (v !== null && v !== undefined && v !== '') vals[f] = v; });
            }
            if (dd.name && !keepName) vals.name = ag.name;
            var dst = build(table, vals, ag, delta, null); dst.setWorkflow(false); var nid = dst.insert();
            if (nid) onInsert(table, nid, ag.name); else if (res.errors.length < 10) res.errors.push(table + ' (copy): ' + (dst.getLastErrorMessage() || 'insert refused'));
            return nid || '';
        }
        cfg.agents.forEach(function (ag) { ag.map = {}; ag.donorRows = {}; ['core', 'security'].forEach(function (g) { var dn = ag.donor[g]; if (dn) ['A', 'G', 'AS', 'CI'].forEach(function (k) { if (dn[k] && ag.ids[k]) ag.map[dn[k]] = ag.ids[k]; }); }); });
        cfg.specs.forEach(function (spec) {
            var st = res.specs[spec.t] = { rows: 0, skipped: 0, failed: 0 }, dd = dict(spec.t), fields = Object.keys(dd).filter(function (f) { return !SKIP.test(f) && dd[f].type !== 'collection'; });
            cfg.agents.forEach(function (ag) {
                var donor = ag.donor[spec.group || 'core'], byId = /^(A|G|AS|CI)$/.test(spec.o), q = spec.f, parents = null;
                if (byId) { if (!donor || !donor[spec.o] || !ag.ids[spec.o]) return; }
                else { parents = ag.donorRows[spec.o]; if (!parents || !parents.length) return; if (!q || q === '*') { q = ''; Object.keys(dd).forEach(function (f) { if (!q && dd[f].ref === spec.o) q = f; }); if (!q) return; } }
                if (byId) {
                    var ex = new GlideRecord(spec.t); ex.addQuery(q, ag.ids[spec.o]); ex.setLimit(1); ex.query(); if (ex.next()) {
                        if (spec.merge) {   // the product already made a blank row for this agent: give it the donor's real values
                            var mrow = null, mid = '';
                            if (cfg.packs) { var pr = packRows(ag, spec, true, q, donor[spec.o])[0]; if (pr) { mrow = {}; Object.keys(pr).forEach(function (f) { if (dd[f] && !SKIP.test(f) && dd[f].type !== 'collection') mrow[f] = pr[f]; }); mid = pr.sys_id; } }
                            else { var dn = new GlideRecord(spec.t); dn.addQuery(q, donor[spec.o]); dn.orderBy('sys_created_on'); dn.setLimit(1); dn.query(); if (dn.next()) { mrow = {}; fields.forEach(function (f) { var v = dn.getValue(f); if (v !== null && v !== undefined && v !== '') mrow[f] = v; }); mid = dn.getUniqueValue(); } }
                            if (mrow) { var mtop = 0; Object.keys(mrow).forEach(function (f) { if (dd[f] && DATE[dd[f].type]) { var t = ms(mrow[f], dd[f].type); if (t > mtop) mtop = t; } }); fill(ex, spec.t, mrow, ag, cfg.packs ? packDelta(ag, spec.group) : ((mtop && cfg.nowMs > mtop) ? cfg.nowMs - mtop : 0), spec.own); ex.setWorkflow(false); ex.update(); st.merged = (st.merged || 0) + 1; ag.donorRows[spec.t] = [mid]; ag.map[mid] = ex.getUniqueValue(); }
                        }
                        st.skipped++; return;
                    }
                }
                var cap = Math.max(1, Math.round((spec.max || 50) * (spec.scale || 1))), rows = [], top = 0;
                if (cfg.packs) {
                    packRows(ag, spec, byId, q, byId ? donor[spec.o] : null, parents || []).slice(0, cap).forEach(function (pr) {
                        var vals = {}; Object.keys(pr).forEach(function (f) { if (!dd[f] || SKIP.test(f) || dd[f].type === 'collection') return; vals[f] = pr[f]; if (DATE[dd[f].type]) { var t = ms(pr[f], dd[f].type); if (t > top) top = t; } });
                        rows.push({ id: pr.sys_id, vals: vals });
                    });
                } else {
                    var gr = new GlideRecord(spec.t); if (byId) gr.addQuery(q, donor[spec.o]); else gr.addQuery(q, 'IN', parents.join(','));
                    gr.orderBy('sys_created_on'); gr.setLimit(cap); gr.query();
                    while (gr.next()) {
                        var vals = {};
                        fields.forEach(function (f) { var v = gr.getValue(f); if (v === null || v === undefined || v === '') return; vals[f] = v; if (DATE[dd[f].type]) { var t = ms(v, dd[f].type); if (t > top) top = t; } });
                        rows.push({ id: gr.getUniqueValue(), vals: vals });
                    }
                }
                var delta = cfg.packs ? packDelta(ag, spec.group) : ((top && cfg.nowMs > top) ? cfg.nowMs - top : 0);
                rows.forEach(function (r, ri) {
                    var dst = build(spec.t, r.vals, ag, delta, spec.own);
                    if (spec.spread) { var sg = new GlideDateTime(); sg.setNumericValue(cfg.nowMs - 86400000 - Math.floor((rows.length - 1 - ri) * 90 * 86400000 / rows.length)); dst.autoSysFields(false); dst.setValue('sys_created_on', sg.getValue()); dst.setValue('sys_updated_on', sg.getValue()); if (spec.accrual) dst.setValue('accrual_period', sg.getDate().getValue()); if (spec.dateField) dst.setValue(spec.dateField, sg.getDate().getValue()); }   // value widgets filter on the created date, so history is spread over ~90 days
                    if (spec.set) Object.keys(spec.set).forEach(function (k) { dst.setValue(k, spec.set[k]); });
                    dst.setWorkflow(spec.wf === true);
                    var nid = dst.insert();
                    if (nid) { ag.map[r.id] = nid; (ag.donorRows[spec.t] = ag.donorRows[spec.t] || []).push(r.id); st.rows++; onInsert(spec.t, nid, ag.name + '|from:' + r.id); }
                    else if (spec.tolerant) { st.skipped++; }
                    else { st.failed++; if (res.errors.length < 10) res.errors.push(spec.t + ': ' + (dst.getLastErrorMessage() || 'insert refused')); }
                });
            });
        });
        cfg.agents.forEach(function (ag) { res.maps[ag.name] = ag.map; });
        return res;
    },

    // Reset: removes everything the app created, found through its ledger and the relations of the agents it made.
    // Runs in global scope as an administrator (the product blocks deletes by other apps); delete access is opened per table for the
    // duration and every setting is restored afterwards.
    reset: function (cfg) {
        var res = { found: {}, deleted: {}, errors: [], notes: [] }, A = [], sets = {}, flags = {}, byLedger = {};
        function chunks(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }
        function idsWhere(table, field, parents) {
            var out = []; if (!parents || !parents.length || !new GlideRecord(table).isValid()) return out;
            chunks(parents, 80).forEach(function (c) { var g = new GlideRecord(table); g.addQuery(field, 'IN', c.join(',')); g.query(); while (g.next()) out.push(g.getUniqueValue()); });
            return out;
        }
        function refField(child, parent) { var d = new GlideRecord('sys_dictionary'); d.addQuery('name', child); d.addQuery('internal_type', 'reference'); d.addQuery('reference', parent); d.setLimit(1); d.query(); return d.next() ? d.getValue('element') : ''; }
        var specOrder = [], extraOrder = [], bucket = extraOrder;
        function add(table, ids) { if (!ids.length) return; sets[table] = (sets[table] || []); ids.forEach(function (x) { if (sets[table].indexOf(x) < 0) sets[table].push(x); }); bucket.push(table); }
        // 1. what the ledger says this app created
        var lg = new GlideRecord('x_snc_aictdemo_ledger'); lg.query();
        while (lg.next()) { var t = lg.getValue('table_name'); (byLedger[t] = byLedger[t] || []).push(lg.getValue('record_id')); }
        A = byLedger[cfg.assetTable] || [];
        // 2. agents and everything attached to them (including rows the product made on its own)
        var base = { A: A, CI: idsWhere('cmdb_ci_function_ai', 'asset', A), G: idsWhere(cfg.govTable, 'asset', A), AS: idsWhere(cfg.grcTable, 'ai_system_digital_asset', A) };
        var entMap = idsWhere('sn_grc_ai_gov_ai_system_entity_map', 'ai_system', base.AS), ents = [];
        if (entMap.length) { var em = new GlideRecord('sn_grc_ai_gov_ai_system_entity_map'); em.addQuery('sys_id', 'IN', entMap.join(',')); em.query(); while (em.next()) ents.push(em.getValue('entity')); }
        var ctl = idsWhere('sn_compliance_control', 'profile', ents);
        // gather in parent-to-child order, then delete children first
        bucket = specOrder;
        cfg.specs.forEach(function (sp) {
            var parents = /^(A|G|AS|CI)$/.test(sp.o) ? base[sp.o] : sets[sp.o], f = sp.f;
            if (!f || f === '*') f = refField(sp.t, sp.o); if (!f) return;
            add(sp.t, idsWhere(sp.t, f, parents));
        });
        bucket = extraOrder;
        add('sn_compliance_m2m_citation_control', idsWhere('sn_compliance_m2m_citation_control', 'control', ctl));
        add('sn_compliance_control', ctl);
        add('sn_compliance_entities_reports', idsWhere('sn_compliance_entities_reports', 'entity', ents));
        add('sn_grc_ai_gov_ai_system_entity_map', entMap);
        add('sn_grc_profile', ents);
        add('sn_ai_sp_asset_security_task', idsWhere('sn_ai_sp_asset_security_task', 'ai_asset', A));
        add(cfg.grcTable, base.AS); add(cfg.govTable, base.G); add('cmdb_ci_function_ai', base.CI);
        // 3. models, people and anything else the ledger holds (the asset rows go last)
        var late = ['cmdb_model', 'sys_user'];
        Object.keys(byLedger).forEach(function (t) { if (t !== cfg.assetTable && !sets[t] && t !== 'core_company' && late.indexOf(t) < 0 && t.indexOf('sn_compliance_') !== 0) add(t, byLedger[t]); });
        add(cfg.assetTable, A);
        ['sn_compliance_m2m_policy_policy_statement', 'sn_compliance_citation', 'sn_compliance_policy_statement', 'sn_compliance_policy', 'sn_compliance_authority_document'].forEach(function (t) { if (byLedger[t] && !sets[t]) add(t, byLedger[t]); });
        late.forEach(function (t) { if (byLedger[t]) add(t, byLedger[t]); });
        var seq = [], full = specOrder.slice().reverse().concat(extraOrder); full.forEach(function (t) { if (seq.indexOf(t) < 0) seq.push(t); });
        seq.forEach(function (t) { res.found[t] = sets[t].length; });
        if (cfg.dry) return res;
        // 4. delete, with delete access opened table by table and put back afterwards
        var elevMsg = 'Could not change table settings. Elevate to the security_admin role (user menu, Elevate role) and run Reset again.';
        function flag(t, on) { var d = new GlideRecord('sys_db_object'); d.addQuery('name', t); d.setLimit(1); d.query(); if (!d.next()) return; var cur = d.getValue('delete_access'); if (on) { if (cur === 'true' || cur === '1') return; flags[t] = cur; d.setValue('delete_access', true); if (!d.update() && res.notes.indexOf(elevMsg) < 0) res.notes.push(elevMsg); } else if (flags[t] !== undefined) { d.setValue('delete_access', flags[t]); d.update(); delete flags[t]; } }
        function flushCaches() { ['syscache_tabledescriptor', 'metacache_system_wide', 'sys_db_object'].forEach(function (n) { try { GlideCacheManager.flush(n); } catch (e) { /* not available */ } }); }
        try {
            seq.forEach(function (t) { flag(t, true); });
            flushCaches();
            if (typeof gs.sleep === 'function') gs.sleep(3000);
            seq.forEach(function (t) {
                var n = 0;
                chunks(sets[t], 500).forEach(function (c) {
                    var q = c.join(','), b = new GlideRecord(t); b.addQuery('sys_id', 'IN', q); b.setWorkflow(false); b.query(); var had = b.getRowCount();   // fast path: one bulk delete per chunk
                    try { var bd = new GlideRecord(t); bd.addQuery('sys_id', 'IN', q); bd.setWorkflow(false); bd.deleteMultiple(); } catch (be) { /* fall through to row-by-row */ }
                    var r = new GlideRecord(t); r.addQuery('sys_id', 'IN', q); r.setWorkflow(false); r.query(); var left = r.getRowCount(); n += had - left;
                    while (r.next()) { if (r.deleteRecord()) n++; else if (res.errors.length < 10) res.errors.push(t + ': ' + (r.getLastErrorMessage() || 'delete refused')); }   // anything the bulk delete left behind
                });
                res.deleted[t] = n;
            });
        } catch (e) { res.errors.push(String(e)); }
        finally { Object.keys(flags).forEach(function (t) { try { flag(t, false); } catch (e2) { res.errors.push('could not restore ' + t + ': ' + e2); } }); flushCaches(); }
        // 5. forget the ledger rows and put the product's highlighted frameworks/policies back as they were
        try { flag('x_snc_aictdemo_ledger', true); flushCaches(); if (typeof gs.sleep === 'function') gs.sleep(2000); var lgd = new GlideRecord('x_snc_aictdemo_ledger'); lgd.setWorkflow(false); lgd.deleteMultiple(); }
        catch (e3) { res.errors.push('ledger not cleared: ' + e3); }
        finally { try { flag('x_snc_aictdemo_ledger', false); } catch (e4) { res.errors.push('could not restore ledger setting: ' + e4); } }
        ['sn_grc_ai_gov.highlighted_authority_document', 'sn_grc_ai_gov.highlighted_policy'].forEach(function (n) {
            var o = new GlideRecord('sys_properties'); o.addQuery('name', 'x_snc_aictdemo.original.' + n); o.setLimit(1); o.query();
            if (o.next()) { var pr = new GlideRecord('sys_properties'); pr.addQuery('name', n); pr.setLimit(1); pr.query(); if (pr.next()) { pr.setValue('value', o.getValue('value') === '__empty__' ? '' : o.getValue('value')); pr.update(); res.notes.push('restored ' + n); } o.deleteRecord(); }
        });
        return res;
    },

    type: 'AictFootprint'
};
