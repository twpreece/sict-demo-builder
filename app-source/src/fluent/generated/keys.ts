import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '366e6137d4104c3580f08301976e9b6d'
                    }
                    'br-start-run': {
                        table: 'sys_script'
                        id: '13bb7df9d4c0499884c91fcd5896d26c'
                    }
                    'builder-menu': {
                        table: 'sys_app_application'
                        id: 'ff6f7e0f60004166b5461f51fd094292'
                    }
                    'builder-module': {
                        table: 'sys_app_module'
                        id: 'e746ec7f11b34ea7aa25706d4dbae77d'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '18545b6c30e7410391f03b3ded21ef4f'
                    }
                    'seed-1': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b3670200eaf34083a4494080a910a5eb'
                    }
                    'seed-10': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b88da59d6dd34fcd8c8f75eb16f6c7e8'
                    }
                    'seed-100': {
                        table: 'x_snc_aictdemo_seed'
                        id: '93c12dc9bc56450fa9c2161ac6e589a3'
                    }
                    'seed-101': {
                        table: 'x_snc_aictdemo_seed'
                        id: '54857fe9afdc4e3884f7f7e95702c897'
                    }
                    'seed-102': {
                        table: 'x_snc_aictdemo_seed'
                        id: '4bac25751e8340b987d67b6eed6a69a0'
                    }
                    'seed-103': {
                        table: 'x_snc_aictdemo_seed'
                        id: '167c6c915c04498ca964609f6e984ac7'
                    }
                    'seed-104': {
                        table: 'x_snc_aictdemo_seed'
                        id: '228814de2df14827a7c56666b491cd42'
                    }
                    'seed-105': {
                        table: 'x_snc_aictdemo_seed'
                        id: '369dbefbe1804a84af74197331ebb7ba'
                    }
                    'seed-106': {
                        table: 'x_snc_aictdemo_seed'
                        id: '3cb90505a3214fc0a5eacf4ab4be7ecd'
                    }
                    'seed-107': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'c156aa448052483a87e758f7942267ea'
                    }
                    'seed-108': {
                        table: 'x_snc_aictdemo_seed'
                        id: '800f5b57e7304d53838662721c24bb02'
                    }
                    'seed-109': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'edff2e68b3944617b767654aae90f455'
                    }
                    'seed-11': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'e1c854803a2a459c85c967de126eee57'
                    }
                    'seed-110': {
                        table: 'x_snc_aictdemo_seed'
                        id: '6f7f1ed4c1194bdab04ad89fdea48201'
                    }
                    'seed-111': {
                        table: 'x_snc_aictdemo_seed'
                        id: '50af4c6586b2437da24a73b0e22a8d63'
                    }
                    'seed-112': {
                        table: 'x_snc_aictdemo_seed'
                        id: '416f13366c6742e5a19dd5e1ef466c61'
                    }
                    'seed-113': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'dd4b77cc32cd4c349202fae5e6aa36e5'
                    }
                    'seed-114': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9527e717bd0741aeacc97747d077dc95'
                    }
                    'seed-12': {
                        table: 'x_snc_aictdemo_seed'
                        id: '34d194c8ebcd4bdf860b49ca98e983b4'
                    }
                    'seed-13': {
                        table: 'x_snc_aictdemo_seed'
                        id: '68ab4c84328d4532876a390685c7ef55'
                    }
                    'seed-14': {
                        table: 'x_snc_aictdemo_seed'
                        id: '99efcdf8d4af48e58179f9818a5e8bd1'
                    }
                    'seed-15': {
                        table: 'x_snc_aictdemo_seed'
                        id: '7d95616ad397400e948a58022cec26f5'
                    }
                    'seed-16': {
                        table: 'x_snc_aictdemo_seed'
                        id: '102ad440a10343a8bb76482b042b431f'
                    }
                    'seed-17': {
                        table: 'x_snc_aictdemo_seed'
                        id: '0a2d63f40d03483faa81996b2e8d1cd7'
                    }
                    'seed-18': {
                        table: 'x_snc_aictdemo_seed'
                        id: '65fe73c1e82849dd9b2b7a2b5f84926d'
                    }
                    'seed-19': {
                        table: 'x_snc_aictdemo_seed'
                        id: '282de9bd807c4d648c5711aa24387194'
                    }
                    'seed-2': {
                        table: 'x_snc_aictdemo_seed'
                        id: '8e3533ebcd0f4153b26a051054e4a863'
                    }
                    'seed-20': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'a0ce347d24bd4597bf46fd29541e50e7'
                    }
                    'seed-21': {
                        table: 'x_snc_aictdemo_seed'
                        id: '54577ddbeed740be8af8ee1d96549d51'
                    }
                    'seed-22': {
                        table: 'x_snc_aictdemo_seed'
                        id: '2edfe2681fc141e7a080996a4d7f60ef'
                    }
                    'seed-23': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'd0dae028e6424e3d9ca7a60ca4cb331d'
                    }
                    'seed-24': {
                        table: 'x_snc_aictdemo_seed'
                        id: '0a91b13d9e2543dd822a4231f90097a3'
                    }
                    'seed-25': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'd98349b9f26e475b82e68632b957b21f'
                    }
                    'seed-26': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f746ccaf73c64e0da675f1038d29e1f6'
                    }
                    'seed-27': {
                        table: 'x_snc_aictdemo_seed'
                        id: '450c91a6e9b8461db4cde2adca54daac'
                    }
                    'seed-28': {
                        table: 'x_snc_aictdemo_seed'
                        id: '1097c626c5c04c18bafd71781e64a691'
                    }
                    'seed-29': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'a997a40b75254cf69906e42193943afa'
                    }
                    'seed-3': {
                        table: 'x_snc_aictdemo_seed'
                        id: '37e956a680854ce5a5130b0036a58b6b'
                    }
                    'seed-30': {
                        table: 'x_snc_aictdemo_seed'
                        id: '190adfd532664bce9c02ab007a97310e'
                    }
                    'seed-31': {
                        table: 'x_snc_aictdemo_seed'
                        id: '67f3eab388e44ef785a0285148587544'
                    }
                    'seed-32': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b8346e7b5db344a2b63ecab87f285f1d'
                    }
                    'seed-33': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'dfac6323d8fa4da8974b75e2dfa8291c'
                    }
                    'seed-34': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'd4739320b1df4f8581f1d5b53a35a4c4'
                    }
                    'seed-35': {
                        table: 'x_snc_aictdemo_seed'
                        id: '0ef0eccd35f14c6e9a1d67a122bd6a8c'
                    }
                    'seed-36': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f0763fa6fe324ceabd4454fd48672c9c'
                    }
                    'seed-37': {
                        table: 'x_snc_aictdemo_seed'
                        id: '146b25558ba8410aa079fbf3ae9b3144'
                    }
                    'seed-38': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'fed0f89733014ad2acd96ac9d9d7f5c5'
                    }
                    'seed-39': {
                        table: 'x_snc_aictdemo_seed'
                        id: '3e3dbaf90559444294d8d7d943466a70'
                    }
                    'seed-4': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'ba6265314f734c77b68cc55d0ef5cf3b'
                    }
                    'seed-40': {
                        table: 'x_snc_aictdemo_seed'
                        id: '230a0f48e6694909911f3fabaae43af8'
                    }
                    'seed-41': {
                        table: 'x_snc_aictdemo_seed'
                        id: '587ba8bb12514430bfea2e59f25fe118'
                    }
                    'seed-42': {
                        table: 'x_snc_aictdemo_seed'
                        id: '36e7981b467646408fe77e1bc4b31f84'
                    }
                    'seed-43': {
                        table: 'x_snc_aictdemo_seed'
                        id: '2932091c44cd4cee97b0e3c28a3c7c82'
                    }
                    'seed-44': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'e4d9ae76808f46f49e80bbf25d3f26d2'
                    }
                    'seed-45': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b6f34be7d7194c3bb3c9bd7e7efc2b29'
                    }
                    'seed-46': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b398c605c63a4c8fabbea6c5905f9ab2'
                    }
                    'seed-47': {
                        table: 'x_snc_aictdemo_seed'
                        id: '637f0db1d6df40f5994710606bae6704'
                    }
                    'seed-48': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9fe247e81c1549a7a3ccda4a44e44f68'
                    }
                    'seed-49': {
                        table: 'x_snc_aictdemo_seed'
                        id: '40eb6b1dfe1e44e68ef85343983cff7f'
                    }
                    'seed-5': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'bcf32bdc5f83472f926415ac21d448a3'
                    }
                    'seed-50': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'c8ad75973ad046afae016596a61b234c'
                    }
                    'seed-51': {
                        table: 'x_snc_aictdemo_seed'
                        id: '1b2192bb01594ed699f584bee2f6cd92'
                    }
                    'seed-52': {
                        table: 'x_snc_aictdemo_seed'
                        id: '3099ac93948441e7a1119a2acecf7ac3'
                    }
                    'seed-53': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b2bda6dec22745bcb33ee9cb659bbbbf'
                    }
                    'seed-54': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'd84b8bf8f7ea4af79552f84d28a5fcff'
                    }
                    'seed-55': {
                        table: 'x_snc_aictdemo_seed'
                        id: '44bfd47fbc9f45e7885ec93bbbf7fa25'
                    }
                    'seed-56': {
                        table: 'x_snc_aictdemo_seed'
                        id: '7bbd47ade0264224adbbd960e03dfbe4'
                    }
                    'seed-57': {
                        table: 'x_snc_aictdemo_seed'
                        id: '84379fdb282c4ae49e30c39f4348e24a'
                    }
                    'seed-58': {
                        table: 'x_snc_aictdemo_seed'
                        id: '41224e2ef6834136aba3d3c25bc32240'
                    }
                    'seed-59': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'c916721d3d5442488b40ad7af620b2cf'
                    }
                    'seed-6': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'e34818d889d545b9a30ea8b929fbd41a'
                    }
                    'seed-60': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9c40a4e861f44d2a928270a33a047b42'
                    }
                    'seed-61': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'acadf115ffd14f998d55e7dbfeefca70'
                    }
                    'seed-62': {
                        table: 'x_snc_aictdemo_seed'
                        id: '6f9ea60a1b26423aaece453a41bc21be'
                    }
                    'seed-63': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9fa2dea38a204990909ce7114af2946d'
                    }
                    'seed-64': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b1ee3520bfca4ecfbe45e8e29d766e21'
                    }
                    'seed-65': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'a0cc5c98d2db473c9d82392718ba08d1'
                    }
                    'seed-66': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9c0452cc726a42d3abc0666207e9c94d'
                    }
                    'seed-67': {
                        table: 'x_snc_aictdemo_seed'
                        id: '4c4738d695e44304b34c7b19412406ca'
                    }
                    'seed-68': {
                        table: 'x_snc_aictdemo_seed'
                        id: '5971754eaec14efdaa988260b60854c5'
                    }
                    'seed-69': {
                        table: 'x_snc_aictdemo_seed'
                        id: '88afe9998bfd4fff8b52d95f6d5115a2'
                    }
                    'seed-7': {
                        table: 'x_snc_aictdemo_seed'
                        id: '4c162ef8fdb040889cda633ce2801378'
                    }
                    'seed-70': {
                        table: 'x_snc_aictdemo_seed'
                        id: '3a6458ab49ca435eb4a5ba6acc4639f1'
                    }
                    'seed-71': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f0a7d838ad4c4521aacfeeb56d23cd24'
                    }
                    'seed-72': {
                        table: 'x_snc_aictdemo_seed'
                        id: '27a8a9fe9609462d84b87fe260b5ccdf'
                    }
                    'seed-73': {
                        table: 'x_snc_aictdemo_seed'
                        id: '74b633f66bd24e3aab1642a12074f561'
                    }
                    'seed-74': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'e757715378084080ab9a543644eb1c00'
                    }
                    'seed-75': {
                        table: 'x_snc_aictdemo_seed'
                        id: '0de1bfe3a5df44c999df97d689687b38'
                    }
                    'seed-76': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f9ff601f3c9947b6845e3d05edac4ad4'
                    }
                    'seed-77': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f6f790d8c41f42419da466815cc0e8d0'
                    }
                    'seed-78': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'da712df121f04e78879765a12eeef879'
                    }
                    'seed-79': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'ed79f23eef7e4bb6a473e05f9d4e7b0a'
                    }
                    'seed-8': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'c7e674b9e02d4e87a302b5e7ae9c015b'
                    }
                    'seed-80': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'e32bded226664c618ae20d2277c12ed6'
                    }
                    'seed-81': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'd1498736a8244464839765955cd39545'
                    }
                    'seed-82': {
                        table: 'x_snc_aictdemo_seed'
                        id: '2d454ec4c7834d1083c012e5f0fcc0d7'
                    }
                    'seed-83': {
                        table: 'x_snc_aictdemo_seed'
                        id: '63c6bff9d3524778a688498941b85a93'
                    }
                    'seed-84': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'adfc6edf383a42cfbbf44f1811813708'
                    }
                    'seed-85': {
                        table: 'x_snc_aictdemo_seed'
                        id: '0b4e9718dcd64cdf9fcdcd8ecc07eec0'
                    }
                    'seed-86': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'dc6b11ba8e744f14a9efbd250bdc5236'
                    }
                    'seed-87': {
                        table: 'x_snc_aictdemo_seed'
                        id: '655781a8fe7d45ea8144248a4c1a6d8a'
                    }
                    'seed-88': {
                        table: 'x_snc_aictdemo_seed'
                        id: '3490646f2c0b48978407bd54bc5d0eb9'
                    }
                    'seed-89': {
                        table: 'x_snc_aictdemo_seed'
                        id: '8f32ed8f820c4c42a8323ba4a4f0bd6a'
                    }
                    'seed-9': {
                        table: 'x_snc_aictdemo_seed'
                        id: '9d0362d6098146e99014a2195b881b0b'
                    }
                    'seed-90': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'a5e6aedf65a24fc08b9171428acac093'
                    }
                    'seed-91': {
                        table: 'x_snc_aictdemo_seed'
                        id: '5ce4bddbcc3a4642a7e38a3fe6bb3c31'
                    }
                    'seed-92': {
                        table: 'x_snc_aictdemo_seed'
                        id: '5d77ab1872174d64b4f6c0f70739be80'
                    }
                    'seed-93': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'dfd8af955ae84553a67415a941af87ba'
                    }
                    'seed-94': {
                        table: 'x_snc_aictdemo_seed'
                        id: '744285e162ec49dd8033b8dca29e1fe8'
                    }
                    'seed-95': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'f138e6c85d0f4f4d846fb04bc4f9b3a9'
                    }
                    'seed-96': {
                        table: 'x_snc_aictdemo_seed'
                        id: '610db906e9ad47fdbdbba78081026f69'
                    }
                    'seed-97': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'b3d533f6a41f4cb5a848fd79ea2b34f6'
                    }
                    'seed-98': {
                        table: 'x_snc_aictdemo_seed'
                        id: 'eb4fb7d57b5443ba88b330701af54fa0'
                    }
                    'seed-99': {
                        table: 'x_snc_aictdemo_seed'
                        id: '59ad8ae57d4e4775ae61c75d46b05667'
                    }
                    'si-aict-demo-builder': {
                        table: 'sys_script_include'
                        id: '027b24059efc43318224da3a88df167e'
                    }
                    'si-aict-footprint': {
                        table: 'sys_script_include'
                        id: '6345a17c661f45a2a0faaf4421561c6d'
                    }
                    src_server_AictDemoBuilder_server_js: {
                        table: 'sys_module'
                        id: '919ed7fdaae04a3bbd315b21433b7dbe'
                    }
                    src_server_AictFootprint_server_js: {
                        table: 'sys_module'
                        id: 'a7e679d9a2cf4263b8e73f5515df86ab'
                    }
                }
                composite: [
                    {
                        table: 'sys_documentation'
                        id: '005f561aa4ff476395d5485cf7972425'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '03e7cad9f5ee4dc89a70ec0822796151'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'config'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '0f31f686c77845408b7293e9ea018e2b'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1608ea2b21d64c62ad27fb8e6942206d'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                            value: 'running'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '1a9f6e7d6a2144baba0bd7f73b3aef09'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'build'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '1cc1559614c44e73856d27834649df0b'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '1ec62faaba4b43568c1f3319b85c079d'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'phase'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '1f63444484474ffd9debcb5439c25d47'
                        key: {
                            name: 'x_snc_aictdemo_run'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '21c98623217a481da9c419e25810a305'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'grp'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '228ab0f5866344dc950db61ac3aa177c'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'config'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '2371380e23784ba6a005ee5262e017f1'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '302f814a34254d728b326fbf8f1597fd'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'dry_run'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3318077f615142f789f67add2c9f12e7'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '35469a361e0b4a818120bc95f870c45b'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'tbl'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '36a71ce01ba04c5b9969959dc1385228'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '36f09bade31f44fa861c0e4e191f79c8'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '3904cfef81cb431fbb69623199966a82'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'grp'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '39d7203ef29c479d8fc236d1dfdc64d1'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'profile'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '40e51ce2327643d88241e381075d81da'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'number'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4258b43cc6c34e2699b0030ec10ac803'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'run'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '49d2397b187f4db88faceb37cb85c332'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'summary'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '4d3cab14f9504673a69e047c9fb756fa'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'NULL'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '54182d48780e4030920f6942540fb24d'
                        key: {
                            logical_table_name: 'x_snc_aictdemo_ledger'
                            col_name_string: 'natural_key'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5580d6617e97412d8629670be233fd7d'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'progress'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '582b3eca598d4145a02193c00bcc9b24'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'script_result'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '5abd662de9634d99bd6db8ad83faf767'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'company'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '5f0ee7074ced40fdad357bc4efc0c588'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'table_name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '60a979c5553a43ab99eab536a825770a'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'phase'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '6116b01157c9403fabe7c51773f5bd5c'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                            value: 'queued'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '611b4baa6d714c56bdb46395a984e38d'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'reset_preview'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '62bcce541b9f4c2c864ce0d51109bbea'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '68d945e04e4f4ba180bb4bd1437d28cf'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '6940d4f5ec0d42ac85706d8f5c2c9171'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'company'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_index'
                        id: '6a5b15739dc54c9f973c8b4c614ccb48'
                        key: {
                            logical_table_name: 'x_snc_aictdemo_seed'
                            col_name_string: 'grp'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '6bb17ea510bf4d0c852b0fbcbabc0768'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'script'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: '6cd6a8dbccd14412b304142327f055b9'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: '6f78cfacd3c84b50b12de91154bc6820'
                        key: {
                            endpoint: 'x_snc_aictdemo_builder.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '742b5c4ec6d3461b89c9e5600bb70c67'
                        key: {
                            name: 'x_snc_aictdemo/main.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '760d44544a7c43ac924f0094ea4b0c85'
                        key: {
                            application_file: '9596e6706f8244bbb163916a94f1ad26'
                            source_artifact: '7ffb277a99704e0495cd85a4691d5800'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '77ff38d5145a46df9bccbddc9da4fde2'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'progress'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '785f0472aa114aecae3b06a9bd67fd2e'
                        key: {
                            application_file: '742b5c4ec6d3461b89c9e5600bb70c67'
                            source_artifact: '7ffb277a99704e0495cd85a4691d5800'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '79531fbb83844629af6fbeeeb5452768'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'dry_run'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7d6a9f22cccb4ad6b26da816cc1187cb'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'record_id'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '7e3ee38e678e4d759c0451f80e3b02f1'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'domain'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '7e6c0fb2938e4e01bd6a5523128539d8'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'record_id'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: '7ffb277a99704e0495cd85a4691d5800'
                        key: {
                            name: 'x_snc_aictdemo_builder.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '805be8ed07074fce8f8546db62fdc3d5'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'payload'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '89fddadad17146429448a8774138ef90'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '8afc4c63aba34be28a683d7faaabfc6a'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                            value: 'done'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '8d35f9f1bee5440a9206e3f7755cc7c6'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: '90b68acba3a3425e95ac45b35259e8f9'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: '91d4c7190b24433faa13556b99022c67'
                        deleted: true
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'approve_traces'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '9596e6706f8244bbb163916a94f1ad26'
                        key: {
                            name: 'x_snc_aictdemo/main'
                        }
                    },
                    {
                        table: 'sys_choice_set'
                        id: '98c558d996ce4e028112b2209c88d2a3'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9a1b819bdbb346cdb4d5c36ccce34fab'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9c018ecdbbee432c83e7cb0dc56c81c8'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'run'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: '9df7aae897b148b1982a56d78c52587c'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'log'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9e2d0a29862c446b9ebfc27e2f7ea959'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'log'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: '9f95b54bf905469a8fe9f81502cb8627'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'number'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'a50901d810034d78bb33fb6e48ee4359'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'a705ece08b4546489de10ba07d66c30d'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'verify'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'aabc9404cd124e2b94f98d9b5cfc7fcf'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'reset'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'abdbc6f6ab6147a7ac13c8ab42bf23d2'
                        deleted: true
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'probe_traces'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'b448e080c6744ff197973b625623f1df'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'tbl'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'bad1f4a7300c4efca5ccc7db175e87cf'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                            element: 'payload'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'bc0ed0fd69304367842af234be1992dd'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'natural_key'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'bfe9a551305d4996858f05b2b2ce84bd'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'natural_key'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c00cbc9bde4043daac44b6820d4eabe5'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'name'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'c1b1912864ae486289a333cc6e6c76f4'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'summary'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'c33bbfd9e7824b13abb933676c7c2d0a'
                        deleted: true
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'action'
                            value: 'revoke_traces'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'c6fe75d7af7c4bef9c1d1e1fdc080c3c'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'script'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_number'
                        id: 'cab45777e18244788b401f72314ff269'
                        key: {
                            category: 'x_snc_aictdemo_run'
                            prefix: 'DMR'
                        }
                    },
                    {
                        table: 'sys_user_role'
                        id: 'cc3aa96d50d34d85be8caa95bdda0b2a'
                        key: {
                            name: 'x_snc_aictdemo.admin'
                        }
                    },
                    {
                        table: 'sys_choice'
                        id: 'd068b411ee0645668852b6162edcf674'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'state'
                            value: 'failed'
                            language: 'en'
                            dependent_value: 'NULL'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'd11cf90a3ab74db9a393d16338433bd3'
                        key: {
                            name: 'x_snc_aictdemo_seed'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd22868151ffe4643880d86d3454c34a3'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'profile'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd4a4bc531ffd40acb07834458e448c3e'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'table_name'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'd815714700584678be1e2aca06c5e091'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'NULL'
                        }
                    },
                    {
                        table: 'sys_db_object'
                        id: 'e437cd230baa43868498745b43c8ab8f'
                        key: {
                            name: 'x_snc_aictdemo_run'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e6b01e2ab7fe4f3c8c20275a783a9c86'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                            element: 'domain'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sys_documentation'
                        id: 'e81197f1797c4b3684c8904f5ee47288'
                        key: {
                            name: 'x_snc_aictdemo_profile'
                            element: 'name'
                            language: 'en'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'f175d48460b642de9ba1c585bb80cd0f'
                        key: {
                            application_file: '6f78cfacd3c84b50b12de91154bc6820'
                            source_artifact: '7ffb277a99704e0495cd85a4691d5800'
                        }
                    },
                    {
                        table: 'ua_table_licensing_config'
                        id: 'f20134857f50404b847d260af2f19647'
                        key: {
                            name: 'x_snc_aictdemo_ledger'
                        }
                    },
                    {
                        table: 'sys_dictionary'
                        id: 'f8332d6842b342e4b711ae9071a64b41'
                        key: {
                            name: 'x_snc_aictdemo_run'
                            element: 'script_result'
                        }
                    },
                ]
            }
        }
    }
}
