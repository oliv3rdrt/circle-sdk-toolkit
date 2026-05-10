import { ERC20_ABI } from "../src/abi/erc20";
import { formatTransferEvent } from "../src/events";
import type { ContractEvent } from "../src/events";

describe("ERC20_ABI", () => {
  it("contains required read functions", () => {
    const signatures = ERC20_ABI as readonly string[];
    expect(signatures.some((s) => s.includes("balanceOf"))).toBe(true);
    expect(signatures.some((s) => s.includes("totalSupply"))).toBe(true);
    expect(signatures.some((s) => s.includes("allowance"))).toBe(true);
  });

  it("contains required write functions", () => {
    const signatures = ERC20_ABI as readonly string[];
    expect(signatures.some((s) => s.includes("transfer("))).toBe(true);
    expect(signatures.some((s) => s.includes("approve("))).toBe(true);
    expect(signatures.some((s) => s.includes("transferFrom("))).toBe(true);
  });

  it("contains Transfer and Approval events", () => {
    const signatures = ERC20_ABI as readonly string[];
    expect(signatures.some((s) => s.startsWith("event Transfer"))).toBe(true);
    expect(signatures.some((s) => s.startsWith("event Approval"))).toBe(true);
  });
});

describe("formatTransferEvent", () => {
  const mockEvent: ContractEvent = {
    id: "evt-1",
    contractId: "ctr-1",
    eventSignature: "Transfer(address,address,uint256)",
    blockNumber: 12345678,
    txHash: "0xabc123",
    logIndex: 0,
    outputValues: {
      from: "0xSender",
      to: "0xReceiver",
      value: "1000000000000000000",
    },
    createDate: "2024-01-01T00:00:00Z",
  };

  it("formats the event into a readable string", () => {
    const formatted = formatTransferEvent(mockEvent);
    expect(formatted).toContain("12345678");
    expect(formatted).toContain("0xSender");
    expect(formatted).toContain("0xReceiver");
    expect(formatted).toContain("1000000000000000000");
  });
});
