import { xdr, scValToBigInt, scValToNative } from '@stellar/stellar-sdk';
import { instanceStorage } from '../instance.js';
import { Status } from './types.js';
import type { AdlState, MarketConfig } from './types.js';
import { parseAdlState, parseMarketConfig } from './types.js';
import { Buffer } from 'buffer';

/**
 * A market's instance storage, as `parseMarketInstance` decodes it.
 * `MarketData`, positions and orders live in persistent entries outside it.
 */
export interface MarketInstanceState {
    /** Global trading parameters, mostly SCALAR_18 rates and ratios; mutable at runtime via the owner-only `set_config`. */
    config: MarketConfig;
    /** 32-byte Chainlink Data Streams stream id (`BytesN<32>` on-chain); a V3 (`0x0003…`) stream, immutable after construction. */
    feedId: Buffer;
    /** Market lifecycle stage; only `Active` admits new position opens. */
    status: Status;
    /** Strategy-vault contract. */
    vault: string;
    /** Settlement token (collateral asset) contract. */
    token: string;
    /** Oracle contract. */
    oracle: string;
    /** Treasury contract (protocol fee sink). */
    treasury: string;
    /** First-delist timestamp, unix seconds. Absent unless the market is delisted, and cleared again if the delist reverts within the grace window. */
    delistedAt?: bigint;
    /** Flat settlement price, price_scalar units; lazy, settable only once a delisted market's grace window has expired. */
    terminalPrice?: bigint;
    /** ADL flags; zeroed default until first written. */
    adl: AdlState;
    /** Current owner. Absent if ownership is renounced. */
    owner?: string;
}

function feedIdBytes(val: xdr.ScVal): Buffer {
    if (val.type !== 'scvBytes') {
        throw new TypeError('market FeedId is not a bytes value');
    }
    return Buffer.from(val.bytes.toBytes());
}

/**
 * The lazy keys fall back to `undefined` or a zeroed `AdlState`.
 * @throws {MarketStateError} `MISSING_STATE` unless `Config`, `FeedId`,
 *   `Status`, `Vault`, `Token`, `Oracle` and `Treasury` are all set.
 */
export function parseMarketInstance(instanceVal: xdr.ScVal): MarketInstanceState {
    const storage = instanceStorage(instanceVal, 'market');
    const delistedAt = storage.get('DelistedAt');
    const terminalPrice = storage.get('TerminalPrice');
    const adl = storage.get('Adl');

    return {
        config: parseMarketConfig(scValToNative(storage.require('Config'))),
        feedId: feedIdBytes(storage.require('FeedId')),
        status: Number(scValToNative(storage.require('Status'))) as Status,
        vault: storage.address('Vault'),
        token: storage.address('Token'),
        oracle: storage.address('Oracle'),
        treasury: storage.address('Treasury'),
        delistedAt: delistedAt ? scValToBigInt(delistedAt) : undefined,
        terminalPrice: terminalPrice ? scValToBigInt(terminalPrice) : undefined,
        adl: adl ? parseAdlState(scValToNative(adl)) : { long: false, short: false },
        owner: storage.optionalAddress('Owner'),
    };
}
