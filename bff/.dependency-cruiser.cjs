/**
 * Testes de arquitetura do BFF.
 * O BFF é uma camada de orquestração (não tem domínio de negócio próprio),
 * então as regras fiscalizam o isolamento adequado a um Backend for Frontend:
 *   - clients HTTP (infraestrutura compartilhada) não dependem dos módulos de feature
 *   - features não dependem umas das outras (acoplamento horizontal)
 *   - sem dependências circulares
 */
module.exports = {
  forbidden: [
    {
      name: 'shared-nao-depende-de-modules',
      severity: 'error',
      comment: 'A camada compartilhada (clients HTTP, config) não pode depender das features.',
      from: { path: '^src/shared' },
      to: { path: '^src/modules' },
    },
    {
      name: 'features-nao-se-acoplam',
      severity: 'error',
      comment: 'Slices de feature não devem importar uns aos outros; comunicação via shared.',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/([^/]+)/',
        pathNot: [
          '^src/modules/$1/', // permite imports dentro da própria feature
        ],
      },
    },
    {
      name: 'sem-dependencias-circulares',
      severity: 'error',
      from: {},
      to: { circular: true, dependencyTypesNot: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: '\\.spec\\.ts$' },
  },
};
