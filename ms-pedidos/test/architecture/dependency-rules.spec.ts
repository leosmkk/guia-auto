import { execSync } from 'child_process';

/**
 * Teste de arquitetura: roda o dependency-cruiser com as regras da Clean
 * Architecture definidas em .dependency-cruiser.cjs. Se alguma regra de
 * dependência for violada (ex.: domain importando infrastructure), o
 * comando sai com código != 0 e o teste falha.
 */
describe('Regras de arquitetura (Clean Architecture)', () => {
  it('nenhuma regra de dependência entre camadas é violada', () => {
    expect(() =>
      execSync('npx depcruise --config .dependency-cruiser.cjs src', {
        cwd: process.cwd(),
        stdio: 'pipe',
      }),
    ).not.toThrow();
  });
});
