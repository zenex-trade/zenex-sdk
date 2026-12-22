# Changelog

## 2.0.0

The SDK moves to `@stellar/stellar-sdk` 17. The contracts it binds and its
own quotes, loaders and bindings are unchanged.

### Requirements

- `@stellar/stellar-sdk` `>=17.0.0 <18.0.0` (peer). Version 16 no longer
  satisfies the range.
- Node 22.12 or later, the floor of stellar-sdk 17.

### Breaking

- The `xdr` values the SDK returns and accepts (`xdr.LedgerKey` from the key
  builders, `Call.args`, the values `parseCallOutcome` and the instance
  parsers take) are stellar-sdk 17 values: unions read through `.type` and
  properties instead of `.switch()` and getter calls. See the stellar-sdk
  [XDR migration guide](https://github.com/stellar/js-stellar-sdk/blob/master/docs/migration/xdr-migration.md).
- Result parsers that hand a decoded value through unchanged
  (`MarketRouterContract.parsers.multicall`, `createAndFill`, and the
  `value` of a `CallOutcome`) return bytes as a `Uint8Array`, as
  stellar-sdk 17's `scValToNative` does. Version 16 returned a `Buffer`.
  `Market.feedId`, `MarketInstanceState.feedId` and
  `MarketContract.parsers.getFeed` still return a `Buffer`.
- A `multicall_try` or try-fill result that is not a `Vec` throws a
  `TypeError` naming the type it got.

## 1.0.0

The initial release of `@zenex-trade/zenex-sdk`: contract bindings,
ledger-state loaders and exact quotes for the Zenex perpetuals DEX on Stellar.

### Contracts

- Core contracts (market, strategy vault, factory, oracle, treasury,
  governance):
  [zenex-contracts](https://github.com/zenex-trade/zenex-contracts) v1.0.0.
  The committed specs are generated from its release assets.
- Market router and fee forwarder: the Zenex utility contracts v0.0.2.

### Requirements

- `@stellar/stellar-sdk` `>=16.0.0 <17.0.0` (peer). Version 17 changed the XDR
  API the SDK calls.
- Node 22 or later.

### Stability

Semver covers the root export and the `./errors` subpath.
