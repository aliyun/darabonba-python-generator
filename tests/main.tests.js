'use strict';

const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');

const DSL = require('@darabonba/parser');

let Generator = require('../lib/generator');

const lang = 'python';

const expectedDir = path.join(__dirname, 'expected/');
const fixturesDir = path.join(__dirname, 'fixtures/');
const outputDir = path.join(__dirname, 'output/');

function compareDirectories(expectedDir, outputDir) {
  const expectedFiles = fs.readdirSync(expectedDir);
  const outputFiles = fs.readdirSync(outputDir);
  for (let fileName of expectedFiles) {
    if (!outputFiles.includes(fileName)) {
      assert.ok(false);
    }
    const expectedPath = path.join(outputDir, fileName);
    const actualPath = path.join(expectedDir, fileName);
    const expectedStat = fs.statSync(expectedPath);
    const actualStat = fs.statSync(actualPath);

    // 如果两个文件都是文件夹，则递归进行比较
    if (expectedStat.isDirectory() && actualStat.isDirectory()) {
      compareDirectories(expectedPath, actualPath);
    }
    // 如果是文件，则比较文件内容
    else if (expectedStat.isFile() && actualStat.isFile()) {
      const expectedContent = fs.readFileSync(expectedPath, 'utf8');
      const acutalContent = fs.readFileSync(actualPath, 'utf8');

      assert.deepStrictEqual(expectedContent, acutalContent);
    }
  }
}

function generate(moduleName, option = {}) {
  const mainFilePath = path.join(fixturesDir, moduleName, 'main.dara') ? path.join(fixturesDir, moduleName, 'main.dara') : path.join(fixturesDir, moduleName, 'main.tea');
  const { dsl: inputDsl, ...generatorOption } = option;
  const moduleOutputDir = generatorOption.outputDir || path.join(outputDir, moduleName);
  const prefixDir = path.join(fixturesDir, moduleName);
  const pkgContent = fs.readFileSync(
    fs.existsSync(path.join(prefixDir, 'Darafile')) ? path.join(prefixDir, 'Darafile') : path.join(prefixDir, 'Teafile'), 'utf8');
  const pkgInfo = JSON.parse(pkgContent);
  const config = {
    package: 'tea_python_tests',
    outputDir: moduleOutputDir,
    pkgDir: path.join(fixturesDir, moduleName),
    ...pkgInfo,
    ...pkgInfo[lang],
    ...generatorOption
  };
  const generator = new Generator(config, lang);

  const dsl = inputDsl || fs.readFileSync(mainFilePath, 'utf8');
  const ast = DSL.parse(dsl, mainFilePath);
  generator.visit(ast);
  return moduleOutputDir;
}

function check(moduleName, expectedDir, option = {}) {
  const moduleOutputDir = generate(moduleName, option);
  compareDirectories(path.join(__dirname, 'expected', moduleName, expectedDir), path.join(moduleOutputDir, expectedDir));
}

describe('Python Generator', function () {

  it('multi should ok', function () {
    check('multi', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });


  it('complex should ok', function () {
    check('complex', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('model should ok', function () {
    check('model', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          additionalPackage: [
            {
              from: '__future__',
              import: 'annotations'
            }
          ]
        }
      });
  });

  it('model config should ok', function () {
    check('modelConfig', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          noneEmpty: true,
          strictModel: true,
          additionalPackage: [
            {
              from: '__future__',
              import: 'annotations'
            }
          ]
        }
      });
  });

  it('map should ok', function () {
    check('map', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('builtin should ok', function () {
    check('builtin', 'tea_python_tests',
      {
        exec: true,
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('exec should ok', function () {
    check('exec', 'tea_python_tests',
      {
        exec: true,
        python: {
          package: 'tea_python_tests',
          clientName: 'exec_client'
        }
      });
  });

  it('alias should ok', function () {
    check('alias', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          packageInfo: {
            name: 'tea-python-tests',
            desc: 'Generate setup.py',
            github: 'https://github.com/dara',
            author: 'AlibabaCloud SDK Team',
            email: 'sdkteam@alibabacloud.com',
            require: ['xxx>=0.0.1, <1.0.0', 'xxx>=0.0.1, <1.0.0']
          }
        }
      });
    const expectedContent = fs.readFileSync(path.join(__dirname, 'expected', 'alias', 'setup.py'), 'utf8');
    const acutalContent = fs.readFileSync(path.join(__dirname, 'output', 'alias', 'setup.py'), 'utf8');

    assert.deepStrictEqual(expectedContent, acutalContent.replace(new RegExp('\\d{2}\\/\\d{2}\\/\\d{4}'), '*'));
  });

  it('const should ok', function () {
    check('const', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('statements should ok', function () {
    check('statements', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('try $Error.message should ok', function () {
    check('try', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('function should ok', function () {
    check('function', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('api should ok', function () {
    check('api', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('OpenAPI subclasses should align package metadata and productVersion', function () {
    this.timeout(10000);
    fs.rmSync(path.join(outputDir, 'phase2'), { recursive: true, force: true });
    check('phase2', 'tea_python_tests');
    const generated = fs.readFileSync(path.join(outputDir, 'phase2', 'tea_python_tests', 'client.py'), 'utf8');
    assert.ok(generated.includes('self._attribute_map.key[\'productVersion\'] = _get_product_version("tea_python_tests")'));
    assert.ok(generated.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(generated.indexOf('super().__init__(config)') < generated.indexOf('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(generated.includes('import importlib as _importlib'));
    assert.ok(generated.includes('import builtins as _builtins'));
    assert.ok(generated.includes('_importlib.import_module(\'importlib.metadata\')'));
    assert.ok(generated.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(generated.includes('if not _builtins.getattr(self, \'_endpoint\', None):'));
    assert.ok(!generated.includes('attribute_map = getattr(self'));
    assert.ok(!generated.includes('\n        endpoint_source ='));
    assert.ok(fs.readFileSync(path.join(outputDir, 'phase2', 'tea_python_tests', '__init__.py'), 'utf8').includes('__version__ = "1.2.3"'));

    const existingDir = generate('phase2', {
      outputDir: path.join(outputDir, 'phase2-existing-version'),
      packageInfo: { name: 'tea_python_tests', version: '9.8.7' }
    });
    const existing = fs.readFileSync(path.join(existingDir, 'tea_python_tests', 'client.py'), 'utf8');
    assert.ok(existing.includes('self._attribute_map.key[\'productVersion\'] = _get_product_version("tea_python_tests")'));
    assert.ok(fs.readFileSync(path.join(existingDir, 'tea_python_tests', '__init__.py'), 'utf8').includes('__version__ = "9.8.7"'));

    const cases = [null, 'alibabacloud_example:^2.3.4', 'alibabacloud_example:~2.3.4', 'alibabacloud_example:1.0.0 || 2.0.0', 'alibabacloud_example:not-a-version', 'alibabacloud_example:1.2.3banana'];
    cases.forEach((release, index) => {
      const caseDir = path.join(outputDir, `phase2-release-${index}`);
      fs.rmSync(caseDir, { recursive: true, force: true });
      generate('phase2', {
        outputDir: caseDir,
        releases: release === null ? {} : { python: release }
      });
      const fallback = fs.readFileSync(path.join(caseDir, 'tea_python_tests', 'client.py'), 'utf8');
      assert.ok(fallback.includes('self._attribute_map.key[\'productVersion\'] = _get_product_version("tea_python_tests")'), release);
      assert.ok(fs.readFileSync(path.join(caseDir, 'tea_python_tests', '__init__.py'), 'utf8').includes('__version__ = "1.0.0"'));
      if (release === 'alibabacloud_example:1.2.3banana') {
        const pip = ['python3.11', 'python3.8', 'python3', 'python'].map(candidate => ({
          python: candidate,
          help: spawnSync(candidate, ['-m', 'pip', 'install', '--help'], { encoding: 'utf8' })
        })).find(candidate => candidate.help.status === 0);
        assert.ok(pip, 'A Python interpreter with pip is required for the invalid-release installation regression');
        const python = pip.python;
        const pipHelp = pip.help;
        const installDir = path.join(outputDir, 'phase2-invalid-release-site');
        fs.rmSync(installDir, { recursive: true, force: true });
        const installArgs = ['-m', 'pip', 'install', '--no-deps'];
        if (pipHelp.stdout.includes('--no-build-isolation')) {
          installArgs.push('--no-build-isolation');
        }
        installArgs.push('--target', installDir, caseDir);
        const installation = spawnSync(python, installArgs, { cwd: caseDir, encoding: 'utf8' });
        assert.strictEqual(installation.status, 0, installation.stderr);
        const metadataDir = fs.readdirSync(installDir).find(name => name.endsWith('.egg-info') || name.endsWith('.dist-info'));
        assert.ok(metadataDir, 'Installed package metadata should exist');
        const metadataFile = metadataDir.endsWith('.dist-info') ? 'METADATA' : 'PKG-INFO';
        const metadata = fs.readFileSync(path.join(installDir, metadataDir, metadataFile), 'utf8');
        assert.strictEqual(/^Version: (.+)$/m.exec(metadata)[1], '1.0.0');
      }
    });
  });

  it('OpenAPI subclasses should use installed normalized metadata and the endpoint source captured at super', function () {
    this.timeout(10000);
    const original = fs.readFileSync(path.join(fixturesDir, 'phase2/main.dara'), 'utf8');
    const dsl = original.replace(/init\(config: OpenApi\.Config\) \{[\s\S]*?\n\}/,
      'init(getattr: OpenApi.Config, _builtins: string) {\n  var cfg = getattr;\n  super(cfg);\n  getattr.endpoint = "";\n}');
    const generatedDir = path.join(outputDir, 'phase2-installed-metadata');
    const installDir = path.join(outputDir, 'phase2-installed-metadata-site');
    fs.rmSync(generatedDir, { recursive: true, force: true });
    fs.rmSync(installDir, { recursive: true, force: true });
    generate('phase2', {
      outputDir: generatedDir,
      packageInfo: { name: 'tea_python_tests', version: '1.2.3RC1' },
      dsl
    });
    const python = ['python3.8', 'python3', 'python'].find(candidate =>
      spawnSync(candidate, ['--version']).status === 0);
    assert.ok(python, 'A Python interpreter with pip is required for the installed-package regression');
    const pipHelp = spawnSync(python, ['-m', 'pip', 'install', '--help'], { encoding: 'utf8' });
    assert.strictEqual(pipHelp.status, 0, pipHelp.stderr);
    const installArgs = ['-m', 'pip', 'install', '--no-deps'];
    if (pipHelp.stdout.includes('--no-build-isolation')) {
      installArgs.push('--no-build-isolation');
    }
    installArgs.push('--target', installDir, generatedDir);
    const installation = spawnSync(python, installArgs, {
      cwd: generatedDir,
      encoding: 'utf8'
    });
    assert.strictEqual(installation.status, 0, installation.stderr);
    const metadataDir = fs.readdirSync(installDir).find(name => name.endsWith('.egg-info') || name.endsWith('.dist-info'));
    const metadataFile = metadataDir.endsWith('.dist-info') ? 'METADATA' : 'PKG-INFO';
    const packageMetadata = fs.readFileSync(path.join(installDir, metadataDir, metadataFile), 'utf8');
    const metadataVersion = /^Version: (.+)$/m.exec(packageMetadata)[1];
    assert.strictEqual(metadataVersion, '1.2.3rc1');

    const consumer = `
import json
import sys
import types

package = types.ModuleType('alibabacloud_tea_openapi')
models = types.ModuleType('alibabacloud_tea_openapi.models')
client_module = types.ModuleType('alibabacloud_tea_openapi.client')
class Config:
    pass
class OpenApiClient:
    def __init__(self, config):
        self._endpoint = config.endpoint or 'https://local.example'
        self._attribute_map = type('AttributeMap', (object,), {})()
        self._attribute_map.key = {}
models.Config = Config
client_module.Client = OpenApiClient
package.models = models
sys.modules['alibabacloud_tea_openapi'] = package
sys.modules['alibabacloud_tea_openapi.models'] = models
sys.modules['alibabacloud_tea_openapi.client'] = client_module
sys.path.insert(0, sys.argv[1])
from tea_python_tests.client import Client
config = Config()
config.endpoint = 'https://explicit.example'
instance = Client(config, 'constructor collision')
print(json.dumps({
    'endpoint': instance._endpoint,
    'endpointSource': instance._attribute_map.key['endpointSource'],
    'productVersion': instance._attribute_map.key['productVersion']
}))
`;
    const installed = spawnSync(python, ['-c', consumer, installDir], {
      cwd: generatedDir,
      encoding: 'utf8'
    });
    assert.strictEqual(installed.status, 0, installed.stderr);
    const attributes = JSON.parse(installed.stdout);
    assert.strictEqual(attributes.endpoint, 'https://explicit.example');
    assert.strictEqual(attributes.productVersion, metadataVersion);
    assert.strictEqual(attributes.endpointSource, 'p');
  });

  it('OpenAPI subclasses should compare the final endpoint with the parent snapshot', function () {
    const original = fs.readFileSync(path.join(fixturesDir, 'phase2/main.dara'), 'utf8');
    const dsl = original.replace(/init\(config: OpenApi\.Config\) \{[\s\S]*?\n\}/,
      'init(config: OpenApi.Config) {\n  super(config);\n  @endpoint = getEndpoint(\'ecs\', @regionId, @endpointRule, @network, @suffix, @endpointMap, @endpoint);\n}')
      .replace('extends OpenApi;', 'extends OpenApi;\n\ntype @endpoint = string\ntype @regionId = string\ntype @endpointRule = string\ntype @network = string\ntype @suffix = string\ntype @endpointMap = map[string]string') +
      '\nfunction getEndpoint(productId: string, regionId: string, endpointRule: string, network: string, suffix: string, endpointMap: map[string]string, endpoint: string): string {\n  return endpoint;\n}\n';
    const generatedDir = generate('phase2', {
      outputDir: path.join(outputDir, 'phase2-product-shape'),
      dsl
    });
    const generated = fs.readFileSync(path.join(generatedDir, 'tea_python_tests', 'client.py'), 'utf8');
    assert.strictEqual(generated, fs.readFileSync(path.join(expectedDir, 'phase2-product-shape/tea_python_tests/client.py'), 'utf8'));
    assert.ok(generated.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(generated.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(generated.includes('self._attribute_map.key[\'endpointSource\'] = \'p\''));
  });

  it('OpenAPI subclasses should support empty, multi-parameter and escaped constructors without temporary collisions', function () {
    const original = fs.readFileSync(path.join(fixturesDir, 'phase2/main.dara'), 'utf8');
    const replaceInit = init => original.replace(/init\(config: OpenApi\.Config\) \{[\s\S]*?\n\}/, init);
    const generateInit = (name, init) => {
      const dir = generate('phase2', { outputDir: path.join(outputDir, `phase2-${name}`), dsl: replaceInit(init) });
      return fs.readFileSync(path.join(dir, 'tea_python_tests', 'client.py'), 'utf8');
    };
    const zero = generateInit('zero', 'init() {\n}');
    assert.ok(zero.includes('def __init__(self):'));
    assert.ok(zero.includes('self._attribute_map.key[\'productVersion\'] = _get_product_version("tea_python_tests")'));

    const multi = generateInit('multi', 'init(label: string, config: OpenApi.Config) {\n  super(config);\n}');
    assert.ok(multi.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(multi.indexOf('super().__init__(config)') < multi.indexOf('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(multi.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(!multi.includes('label.endpoint'));

    const escaped = generateInit('escaped', 'init(lambda: OpenApi.Config) {\n  super(lambda);\n}');
    assert.ok(escaped.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(escaped.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));

    const alias = generateInit('alias', 'init(config: OpenApi.Config) {\n  var cfg = config;\n  super(cfg);\n}');
    const aliasSnapshot = '_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)';
    assert.ok(alias.includes(aliasSnapshot));
    assert.ok(alias.indexOf('super().__init__(cfg)') < alias.indexOf(aliasSnapshot));
    assert.ok(alias.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(alias.includes('self._attribute_map.key[\'endpointSource\'] = \'p\''));

    const rebound = generateInit('rebound-config', 'init(config: OpenApi.Config) {\n  config = new OpenApi.Config{};\n  super(config);\n}');
    assert.ok(rebound.includes('super().__init__(config)'));
    assert.ok(rebound.includes('self._attribute_map.key[\'endpointSource\'] = \'u\''));
    assert.ok(!rebound.includes('self._attribute_map.key[\'endpointSource\'] = \'p\''));

    const reboundAlias = generateInit('rebound-config-alias', 'init(config: OpenApi.Config) {\n  config = new OpenApi.Config{};\n  var cfg = config;\n  super(cfg);\n}');
    assert.ok(reboundAlias.includes('super().__init__(cfg)'));
    assert.ok(reboundAlias.includes('self._attribute_map.key[\'endpointSource\'] = \'u\''));
    assert.ok(!reboundAlias.includes('self._attribute_map.key[\'endpointSource\'] = \'p\''));

    const copied = generateInit('copied-alias', 'type @endpoint = string\n\ninit(config: OpenApi.Config) {\n  var cfg = config;\n  super(cfg);\n  @endpoint = config.endpoint;\n}');
    assert.ok(copied.includes(aliasSnapshot));
    assert.ok(copied.includes('self._attribute_map.key[\'endpointSource\'] = \'p\''));

    const builtinCollision = generateInit('builtin-collision', 'init(bool: OpenApi.Config) {\n  super(bool);\n}');
    assert.ok(builtinCollision.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(!builtinCollision.includes('bool(bool.endpoint)'));

    const importCollision = generateInit('import-collision', 'init(importlib: OpenApi.Config, _importlib: string) {\n  super(importlib);\n}');
    assert.ok(importCollision.includes('import importlib as __importlib'));
    assert.ok(importCollision.includes('__importlib.import_module(\'importlib.metadata\')'));
    assert.ok(!importCollision.includes('= importlib.import_module'));

    const getattrCollision = generateInit('getattr-collision', 'init(getattr: OpenApi.Config, _builtins: string) {\n  super(getattr);\n}');
    assert.ok(getattrCollision.includes('import builtins as _builtins_'));
    assert.ok(getattrCollision.includes('_endpoint_source = _builtins_.getattr(self, \'_endpoint\', None)'));
    assert.ok(getattrCollision.includes('elif _builtins_.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(!getattrCollision.includes('__builtins.getattr'));

    const mutated = generateInit('mutated', 'init(config: OpenApi.Config) {\n  super(config);\n  config.endpoint = "";\n}');
    const snapshot = '_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)';
    assert.ok(mutated.indexOf(snapshot) >= 0);
    assert.ok(mutated.indexOf('super().__init__(config)') < mutated.indexOf(snapshot));
    assert.ok(mutated.indexOf(snapshot) < mutated.indexOf('config.endpoint = \'\''));
    assert.ok(mutated.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(!mutated.includes('if config.endpoint:'));

    const collision = generateInit('collision', 'init(attributeMap: OpenApi.Config, endpointSource: string) {\n  super(attributeMap);\n}');
    assert.ok(collision.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(collision.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));
    assert.ok(!collision.includes('attribute_map = getattr(self'));
    assert.ok(!collision.includes('\n        endpoint_source ='));

    const snapshotCollision = generateInit('snapshot-collision', 'init(_endpointSource: OpenApi.Config) {\n  super(_endpointSource);\n}');
    assert.ok(snapshotCollision.includes('__endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(snapshotCollision.includes('elif _builtins.getattr(self, \'_endpoint\', None) != __endpoint_source:'));

    const local = generateInit('local', 'type @endpoint = string\n\ninit(config: OpenApi.Config) {\n  super(config);\n  @endpoint = "https://local.example";\n}');
    assert.ok(local.includes('_endpoint_source = _builtins.getattr(self, \'_endpoint\', None)'));
    assert.ok(local.includes('elif _builtins.getattr(self, \'_endpoint\', None) != _endpoint_source:'));

    const generator = Object.create(Generator.prototype);
    generator.parentModule = { lexeme: 'OpenApi' };
    generator.packageInfo = { OpenApi: { namemespace: 'alibabacloud_tea_openapi' } };
    generator.packageVersion = null;
    generator.userAgentVersionHelperName = '_get_product_version';
    generator.config = { keywords: [] };
    let generatedFallback = '';
    generator.emit = text => { generatedFallback += text; };
    generator.visitUserAgentMetadata({
      params: { params: [] },
      initBody: { stmts: [{ type: 'super', args: [] }] }
    }, 0);
    assert.ok(generatedFallback.includes('self._attribute_map.key[\'productVersion\'] = _get_product_version("")'));
    assert.ok(generatedFallback.includes('self._attribute_map.key[\'endpointSource\'] = \'u\''));
  });

  it('OpenAPI helpers should cover simple aliases, empty super and metadata fallbacks', function () {
    const generator = Object.create(Generator.prototype);
    generator.parentModule = { lexeme: 'OpenApi' };
    generator.config = { keywords: [] };
    const configParam = {
      paramName: { lexeme: 'config' },
      paramType: { type: 'moduleModel', path: [{ lexeme: 'OpenApi' }, { lexeme: 'Config' }] }
    };
    assert.strictEqual(generator.getUserAgentConfigSource({}).superCalled, false);
    const variable = id => ({ type: 'variable', id: { lexeme: id } });
    const source = generator.getUserAgentConfigSource({
      params: { params: [configParam] },
      initBody: { stmts: [
        { type: 'declare', id: { lexeme: 'cfg' }, expr: variable('config') },
        { type: 'assign', left: variable('other'), expr: variable('cfg') },
        { type: 'super', args: [variable('other')] }
      ] }
    });
    assert.strictEqual(source.config, configParam);
    const cycle = generator.getUserAgentConfigSource({
      params: { params: [configParam] },
      initBody: { stmts: [
        { type: 'declare', id: { lexeme: 'cfg' }, expr: variable('cfg') },
        { type: 'super', args: [variable('cfg')] }
      ] }
    });
    assert.strictEqual(cycle.config, null);
    const unknown = generator.getUserAgentConfigSource({
      params: { params: [configParam] },
      initBody: { stmts: [{ type: 'super', args: [{ type: 'call' }] }] }
    });
    assert.strictEqual(unknown.config, null);

    generator.imports = [{ className: 'importlib', aliasName: '_importlib' }, { className: 'builtins', aliasName: '_builtins' }];
    let emitted = '';
    generator.emit = text => { emitted += text; };
    generator.prepareUserAgentMetadata({
      type: 'init',
      params: { params: [{ paramName: { lexeme: '_get_product_version' } }, { paramName: { lexeme: '_importlib' } }, { paramName: { lexeme: '_builtins' } }] }
    });
    assert.strictEqual(generator.userAgentVersionHelperName, '_get_product_version_');
    assert.strictEqual(generator.userAgentGetattrName, '_builtins_.getattr');
    assert.ok(emitted.includes('def _get_product_version_(package_name):'));
    assert.ok(emitted.includes('__importlib.import_module'));
  });

  it('import should ok', function () {
    check('import', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          packageInfo: {
            name: 'tea_python_tests',
            desc: 'Generate setup.py',
            github: 'https://github.com/',
            author: 'Alibaba',
            email: 'sdk-team@alibabacloud.com'
          },
          additionalPackage: [
            {
              from: '__future__',
              import: 'annotations'
            }
          ]
        }
      });
    const expected = fs.readFileSync(path.join(expectedDir, 'import', 'setup.py'), 'utf8');
    const output = fs.readFileSync(path.join(outputDir, 'import', 'setup.py'), 'utf8');
    assert.deepStrictEqual(output.replace(new RegExp('\\d{2}\\/\\d{2}\\/\\d{4}'), '*'), expected);
  });



  it('add annotation should ok', function () {
    check('annotation', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('add comments should ok', function () {
    check('comment', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });



  it('empty should ok', function () {
    check('empty', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          packageInfo: {
            name: 'tea_python_tests',
            desc: 'Generate setup.py',
            github: 'https://github.com/',
            author: 'Alibaba',
            email: 'sdk-team@alibabacloud.com'
          }
        }
      });
  });

  it('super should ok', function () {
    check('super', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });


  it('typedef should ok', function () {
    check('typedef', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client',
          packageInfo: {
            name: 'tea_python_tests',
            desc: 'Generate setup.py',
            github: 'https://github.com/',
            author: 'Alibaba',
            email: 'sdk-team@alibabacloud.com'
          },
          typedef: {
            HttpResponse: {
              import: 'requests',
              type: 'Response',
              package: 'requests:2.21.0'
            },
            HttpHeader: {
              import: null,
              type: 'Dict[str, Any]',
              package: null
            },
            TeaModel: {
              import: 'Tea.model',
              type: 'TeaModel',
              package: 'alibabacloud-tea:0.2.9'
            },
            TeaException: {
              import: 'Tea.exceptions',
              type: 'TeaException',
              package: 'alibabacloud-tea:0.2.9'
            }
          }
        }
      });
  });

  it('websocket inner module import should use snake_case', function () {
    check('websocket', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
  });

  it('async retry backoff should await sleep_async while sync stays blocking', function () {
    check('api', 'tea_python_tests',
      {
        python: {
          package: 'tea_python_tests',
          clientName: 'client'
        }
      });
    const generated = fs.readFileSync(path.join(outputDir, 'api', 'tea_python_tests', 'client.py'), 'utf8');
    const sliceBlock = (header) => {
      const start = generated.indexOf(header + '(');
      assert.ok(start >= 0, header + ' not generated');
      const rest = generated.slice(start);
      const next = rest.search(/\n {4}(async def|def) /);
      return next < 0 ? rest : rest.slice(0, next);
    };
    const asyncBlock = sliceBlock('async def hello_runtime_async');
    const syncBlock = sliceBlock('def hello_runtime');
    assert.ok(asyncBlock.includes('await DaraCore.sleep_async(_backoff_time)'), 'async backoff must be awaitable');
    assert.ok(!asyncBlock.includes('DaraCore.sleep('), 'async backoff must not block the event loop');
    assert.ok(syncBlock.includes('DaraCore.sleep(_backoff_time)'), 'sync backoff must keep blocking sleep');
    assert.ok(!syncBlock.includes('sleep_async'), 'sync backoff must not become awaitable');
  });
});