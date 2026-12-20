// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @title IssuerRegistry: Lesson 4 practice contract, a first step toward the certificate contract
/// @notice Stores who the issuer (owner) is, the issuer's name, and how many certificates were registered.
contract IssuerRegistry {
    // State variables: stored permanently on the blockchain
    address public owner; // the account that deployed the contract = the issuer
    string public issuerName; // a label for the issuer
    uint256 public certificateCount; // how many practice certificates have been registered

    // Runs once, when the contract is deployed
    constructor() {
        owner = msg.sender; // msg.sender = the account that sent this transaction
        issuerName = "Sabaidee Crypto";
    }

    // Write function: changes storage, so it costs gas
    function setIssuerName(string calldata newName) external {
        require(
            msg.sender == owner,
            "Only the owner can change the issuer name"
        );
        issuerName = newName;
    }

    // Write function: counts one more practice certificate (owner only)
    function registerPracticeCertificate() external {
        require(
            msg.sender == owner,
            "Only the owner can register certificates"
        );
        certificateCount += 1;
    }

    // Read function: view = does not change storage, so it is free to call
    function isOwner(address account) external view returns (bool) {
        return account == owner;
    }
}
