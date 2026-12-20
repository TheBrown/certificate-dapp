// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @title CertificateStore: Lesson 5 practice contract, structs and mappings for certificate records
/// @notice The issuer (owner) stores certificate records. Anyone can look up a record by its ID or by its hash.
contract CertificateStore {
    address public owner;
    uint256 public certificateCount;

    struct Certificate {
        bytes32 certHash; // keccak256 fingerprint of the certificate data or PDF
        string recipientName; // who received the certificate
        string course; // course name
        uint256 issuedAt; // Unix timestamp (seconds since 1 Jan 1970 UTC)
        bool exists; // true once this ID has been filled in
    }

    mapping(uint256 => Certificate) public certificates; // ID -> record
    mapping(bytes32 => uint256) public idByHash; // hash -> ID (0 = not found)

    constructor() {
        owner = msg.sender;
    }

    function addCertificate(
        bytes32 certHash,
        string calldata recipientName,
        string calldata course,
        uint256 issuedAt
    ) external returns (uint256 id) {
        require(msg.sender == owner, "Only the owner can add certificates");
        require(certHash != bytes32(0), "Certificate hash is empty");
        require(idByHash[certHash] == 0, "Certificate already added");

        certificateCount += 1;
        id = certificateCount;

        certificates[id] = Certificate({
            certHash: certHash,
            recipientName: recipientName,
            course: course,
            issuedAt: issuedAt,
            exists: true
        });
        idByHash[certHash] = id;
    }

    function getCertificateByHash(
        bytes32 certHash
    ) external view returns (uint256 id, Certificate memory cert) {
        id = idByHash[certHash];
        require(id != 0, "Certificate not found");
        cert = certificates[id];
    }
}
