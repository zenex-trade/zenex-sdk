import { scValToNative, xdr } from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

/** The arguments of the `invokeContract` call an operation carries. */
export function invokeArgsOf(operation: string): xdr.InvokeContractArgs {
    return xdr.expectUnionVariant(hostFunctionOf(operation), 'hostFunctionTypeInvokeContract')
        .invokeContract;
}

/** The arguments of the `createContractV2` call an operation carries. */
export function createArgsOf(operation: string): xdr.CreateContractArgsV2 {
    return xdr.expectUnionVariant(hostFunctionOf(operation), 'hostFunctionTypeCreateContractV2')
        .createContractV2;
}

function hostFunctionOf(operation: string): xdr.HostFunction {
    const body = xdr.Operation.fromXdr(operation, 'base64').body;
    return xdr.expectUnionVariant(body, 'invokeHostFunction').invokeHostFunctionOp.hostFunction;
}

/** The contract-data arm of a ledger key. */
export function contractDataKey(key: xdr.LedgerKey): xdr.LedgerKeyContractData {
    return xdr.expectUnionVariant(key, 'contractData').contractData;
}

/** The items of a `Vec` value. */
export function vecOf(value: xdr.ScVal): xdr.ScVal[] {
    return xdr.expectUnionVariant(value, 'scvVec').vec ?? [];
}

/** The entries of a `Map` value. */
export function mapOf(value: xdr.ScVal): xdr.ScMapEntry[] {
    return xdr.expectUnionVariant(value, 'scvMap').map ?? [];
}

/** The text of a `Symbol` value. */
export function symOf(value: xdr.ScVal): string {
    return xdr.expectUnionVariant(value, 'scvSymbol').sym.toString();
}

/** The bytes of a `Bytes` value. */
export function bytesOf(value: xdr.ScVal): Uint8Array {
    return xdr.expectUnionVariant(value, 'scvBytes').bytes.toBytes();
}

/** `scValToNative`, with bytes as a `Buffer` so they compare against `Buffer` fixtures. */
export function nativeArg(value: xdr.ScVal): ReturnType<typeof scValToNative> {
    const native: unknown = scValToNative(value);
    return native instanceof Uint8Array ? Buffer.from(native) : native;
}
