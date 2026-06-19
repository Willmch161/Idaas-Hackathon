// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// Smart contract ini menyimpan log verifikasi secara permanen di blockchain
contract AuditTrail {
    struct VerificationLog {
        string institutionId;
        string userId;
        uint256 timestamp;
        string status;
    }

    VerificationLog[] public logs;
    address public owner;

    event VerificationLogged(
        uint256 indexed logIndex,
        string institutionId,
        string userId,
        string status
    );

    constructor() { owner = msg.sender; }

    modifier onlyOwner() {
        require(msg.sender == owner, "Hanya owner yang boleh");
        _;
    }

    function logVerification(
        string memory institutionId,
        string memory userId,
        string memory status
    ) external onlyOwner returns (uint256) {
        logs.push(VerificationLog({
            institutionId: institutionId,
            userId: userId,
            timestamp: block.timestamp,
            status: status
        }));
        uint256 idx = logs.length - 1;
        emit VerificationLogged(idx, institutionId, userId, status);
        return idx;
    }

    function getTotalLogs() external view returns (uint256) {
        return logs.length;
    }
}
