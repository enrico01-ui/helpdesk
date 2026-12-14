#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/63f363e106531579f08edac6aac10815c074f848b4b61b3100307d240afb8c84/contract';
import startContract from '../../snapshots/63f363e106531579f08edac6aac10815c074f848b4b61b3100307d240afb8c84/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bcf6b31ac515b694f34399d8626f778d3acd94a93b2a6a88a80520c7957573d6/contract';
import endContract from '../../snapshots/bcf6b31ac515b694f34399d8626f778d3acd94a93b2a6a88a80520c7957573d6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('role', 'text', {
          notNull: true,
          default: lit('USER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'passwordHash',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_role_check_1954e8c0',
        expression: sql`"role" IN ('USER', 'ADMIN')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
