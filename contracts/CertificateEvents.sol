// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @title CertificateEvents: Lesson 6 practice contract, events and the onlyOwner modifier
/// @notice Builds on Lesson 5's CertificateStore. Adds events so apps and explorers can see what happened,
///         and a reusable onlyOwner modifier for owner-only functions.
contract CertificateEvents {
    address public owner;
    uint256 public certificateCount;

    struct Certificate {
        bytes32 certHash;
        string recipientName;
        string course;
        uint256 issuedAt;
        bool exists;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(bytes32 => uint256) public idByHash;

    event CertificateAdded(
        uint256 indexed id,
        bytes32 indexed certHash,
        address indexed issuer,
        string recipientName,
        string course
    );

    event IssuerNameChanged(string oldName, string newName);

    string public issuerName;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can do this");
        _;
    }

    constructor() {
        owner = msg.sender;
        issuerName = "Sabaidee Crypto";
    }

    function addCertificate(
        bytes32 certHash,
        string calldata recipientName,
        string calldata course
    ) external onlyOwner returns (uint256 id) {
        require(certHash != bytes32(0), "Certificate hash is empty");
        require(idByHash[certHash] == 0, "Certificate already added");

        certificateCount += 1;
        id = certificateCount;

        certificates[id] = Certificate({
            certHash: certHash,
            recipientName: recipientName,
            course: course,
            issuedAt: block.timestamp,
            exists: true
        });
        idByHash[certHash] = id;

        emit CertificateAdded(id, certHash, msg.sender, recipientName, course);
    }

    function setIssuerName(string calldata newName) external onlyOwner {
        string memory oldName = issuerName;
        issuerName = newName;
        emit IssuerNameChanged(oldName, newName);
    }

    function getCertificateByHash(
        bytes32 certHash
    ) external view returns (uint256 id, Certificate memory cert) {
        id = idByHash[certHash];
        require(id != 0, "Certificate not found");
        cert = certificates[id];
    }
}
