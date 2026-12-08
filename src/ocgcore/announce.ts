import { OcgOpCode, OcgType, type OcgCardData } from 'ocgcore-wasm';

/**
 * Mirror OCGCore's is_declarable() evaluation for ANNOUNCE_CARD candidates.
 *
 * Keep this evaluator local instead of relying on ocgcore-wasm@0.1.6's helper:
 * its ISATTRIBUTE opcode compares against card.code rather than card.attribute.
 */
export function cardMatchesAnnounceOpcodes(card: OcgCardData, opcodes: readonly bigint[]): boolean {
  const stack: bigint[] = [];
  let allowAliases = false;
  let allowTokens = false;
  const int64 = (value: bigint) => BigInt.asIntN(64, value);

  for (const opcode of opcodes) {
    switch (opcode) {
      case OcgOpCode.ADD:
      case OcgOpCode.SUB:
      case OcgOpCode.MUL:
      case OcgOpCode.DIV:
      case OcgOpCode.AND:
      case OcgOpCode.OR:
      case OcgOpCode.BAND:
      case OcgOpCode.BOR:
      case OcgOpCode.BXOR:
      case OcgOpCode.LSHIFT:
      case OcgOpCode.RSHIFT: {
        if (stack.length < 2) break;
        const rhs = stack.pop()!;
        const lhs = stack.pop()!;
        if (opcode === OcgOpCode.ADD) stack.push(int64(lhs + rhs));
        else if (opcode === OcgOpCode.SUB) stack.push(int64(lhs - rhs));
        else if (opcode === OcgOpCode.MUL) stack.push(int64(lhs * rhs));
        else if (opcode === OcgOpCode.DIV) {
          if (rhs === 0n) return false;
          stack.push(int64(lhs / rhs));
        } else if (opcode === OcgOpCode.AND) stack.push(lhs !== 0n && rhs !== 0n ? 1n : 0n);
        else if (opcode === OcgOpCode.OR) stack.push(lhs !== 0n || rhs !== 0n ? 1n : 0n);
        else if (opcode === OcgOpCode.BAND) stack.push(int64(lhs & rhs));
        else if (opcode === OcgOpCode.BOR) stack.push(int64(lhs | rhs));
        else if (opcode === OcgOpCode.BXOR) stack.push(int64(lhs ^ rhs));
        else {
          if (rhs < 0n || rhs > 63n) return false;
          stack.push(int64(opcode === OcgOpCode.LSHIFT ? lhs << rhs : lhs >> rhs));
        }
        break;
      }
      case OcgOpCode.NEG:
      case OcgOpCode.NOT:
      case OcgOpCode.BNOT: {
        if (stack.length < 1) break;
        const value = stack.pop()!;
        stack.push(opcode === OcgOpCode.NEG ? int64(-value)
          : opcode === OcgOpCode.NOT ? (value !== 0n ? 0n : 1n)
          : int64(~value));
        break;
      }
      case OcgOpCode.ALLOW_ALIASES:
        allowAliases = true;
        break;
      case OcgOpCode.ALLOW_TOKENS:
        allowTokens = true;
        break;
      case OcgOpCode.ISCODE:
        if (stack.length >= 1) {
          const value = stack.pop()!;
          stack.push(BigInt(card.code >>> 0) === BigInt.asUintN(32, value) ? 1n : 0n);
        }
        break;
      case OcgOpCode.ISSETCARD:
        if (stack.length >= 1) {
          const setCode = Number(int64(stack.pop()!));
          const setType = setCode & 0x0fff;
          const setSubType = setCode & 0xf000;
          const matches = card.setcodes.some(set => (set & 0x0fff) === setType
            && ((set & 0xf000) & setSubType) === setSubType);
          stack.push(matches ? 1n : 0n);
        }
        break;
      case OcgOpCode.ISTYPE:
        if (stack.length >= 1) {
          const value = stack.pop()!;
          stack.push((BigInt(card.type) & value) !== 0n ? 1n : 0n);
        }
        break;
      case OcgOpCode.ISRACE:
        if (stack.length >= 1) {
          const value = stack.pop()!;
          stack.push((BigInt.asUintN(64, card.race) & value) !== 0n ? 1n : 0n);
        }
        break;
      case OcgOpCode.ISATTRIBUTE:
        if (stack.length >= 1) {
          const value = stack.pop()!;
          stack.push((BigInt(card.attribute) & value) !== 0n ? 1n : 0n);
        }
        break;
      case OcgOpCode.GETCODE:
        stack.push(BigInt(card.code >>> 0));
        break;
      case OcgOpCode.GETTYPE:
        stack.push(BigInt(card.type));
        break;
      case OcgOpCode.GETRACE:
        stack.push(BigInt.asUintN(64, card.race));
        break;
      case OcgOpCode.GETATTRIBUTE:
        stack.push(BigInt(card.attribute));
        break;
      default:
        // OCGCore pushes literal values and unknown opcodes onto the RPN stack.
        stack.push(opcode);
        break;
    }
  }

  if (stack.length !== 1 || stack[0] === 0n) return false;
  if (card.code === 78734254 || card.code === 13857930) return true;
  if (!allowAliases && card.alias !== 0) return false;
  const monsterTokenMask = OcgType.MONSTER | OcgType.TOKEN;
  if (!allowTokens && (card.type & monsterTokenMask) === monsterTokenMask) return false;
  return true;
}
