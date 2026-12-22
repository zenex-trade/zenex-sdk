import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The SDK hands live `@stellar/stellar-sdk` objects across its public API
// (`xdr.LedgerKey` from src/contracts/keys.ts, `Call.args: xdr.ScVal[]`, the
// `*Call` builders). That is only safe because of how the dependency is
// declared, so the declaration is pinned here rather than left to review.
//
// - peerDependency, never a bundled hard dependency: the consumer supplies one
//   shared instance instead of us shipping a second copy of js-xdr.
// - floor at >=17.0.0: v17 rebuilt the XDR API (unions read through `.type`
//   and properties, enums are singletons), and the SDK calls that API. On
//   16.x the first ledger read fails.
//
// - ceiling below 18: a new major can change the XDR API again. npm installs
//   the latest major a range admits, so an open range ships a broken install.
//
// The suite runs clean on 17.0.1 and on 17.5.0. Lowering the floor, dropping
// the ceiling or moving this into `dependencies` silently re-opens a hazard,
// so each is a failure here.
const manifest = JSON.parse(
    readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8'),
) as {
    dependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
};

const STELLAR_SDK = '@stellar/stellar-sdk';

describe('stellar-sdk dependency declaration', () => {
    it('is a peer dependency, not a bundled one', () => {
        expect(manifest.peerDependencies?.[STELLAR_SDK]).toBeDefined();
        expect(manifest.dependencies?.[STELLAR_SDK]).toBeUndefined();
    });

    it('floors the peer range at the v17 XDR API', () => {
        const range = manifest.peerDependencies?.[STELLAR_SDK] ?? '';
        const match = /^>=\s*(\d+)\./.exec(range);

        expect(
            match,
            `peer range must be a ">=<major>." floor at the v17 XDR API, got "${range}"`,
        ).not.toBeNull();
        expect(Number(match![1])).toBe(17);
    });

    it('caps the peer range below the next major', () => {
        const range = manifest.peerDependencies?.[STELLAR_SDK] ?? '';
        const ceiling = /<\s*(\d+)\.0\.0\s*$/.exec(range);

        expect(
            ceiling,
            `peer range must end in a "<<major>.0.0" ceiling, got "${range}"`,
        ).not.toBeNull();
        expect(Number(ceiling![1])).toBe(18);
    });
});
