// SPDX-License-Identifier: MIT
pragma solidity 0.8.39;

/// @title CertificateRegistry: MVP contract for @SabaideeCrypto's certificate verification dApp
/// @notice The owner (issuer) can issue and revoke certificates. Anyone can verify by ID or hash for free.
contract CertificateRegistry {
    address public owner;
    string public issuerName;
    uint256 public certificateCount;

    struct Certificate {
        bytes32 certHash;
        string recipientName;
        string course;
        uint256 issuedAt;
        bool revoked;
        uint256 revokedAt;
        string revokeReason;
        bool exists;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(bytes32 => uint256) public idByHash;

    event CertificateIssued(
        uint256 indexed id,
        bytes32 indexed certHash,
        address indexed issuer,
        string recipientName,
        string course,
        uint256 issuedAt
    );

    event CertificateRevoked(
        uint256 indexed id,
        bytes32 indexed certHash,
        address indexed issuer,
        string reason,
        uint256 revokedAt
    );

    event IssuerNameChanged(string oldName, string newName);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can do this");
        _;
    }

    constructor() {
        owner = msg.sender;
        issuerName = "Sabaidee Crypto";
    }

    /// @notice Issue a new certificate and record its keccak256 hash on-chain. Only the owner.
    function issue(
        bytes32 certHash,
        string calldata recipientName,
        string calldata course
    ) external onlyOwner returns (uint256 id) {
        require(certHash != bytes32(0), "Certificate hash is empty");
        require(bytes(recipientName).length > 0, "Recipient name is empty");
        require(bytes(course).length > 0, "Course is empty");
        require(idByHash[certHash] == 0, "Certificate already issued");

        certificateCount += 1;
        id = certificateCount;

        certificates[id] = Certificate({
            certHash: certHash,
            recipientName: recipientName,
            course: course,
            issuedAt: block.timestamp,
            revoked: false,
            revokedAt: 0,
            revokeReason: "",
            exists: true
        });
        idByHash[certHash] = id;

        emit CertificateIssued(
            id,
            certHash,
            msg.sender,
            recipientName,
            course,
            block.timestamp
        );
    }

    /// @notice Mark an existing certificate as revoked (without deleting its history). Only the owner.
    function revoke(uint256 id, string calldata reason) external onlyOwner {
        Certificate storage cert = certificates[id];
        require(cert.exists, "Certificate not found");
        require(!cert.revoked, "Certificate already revoked");

        cert.revoked = true;
        cert.revokedAt = block.timestamp;
        cert.revokeReason = reason;

        emit CertificateRevoked(
            id,
            cert.certHash,
            msg.sender,
            reason,
            block.timestamp
        );
    }

    /// @notice Verify a certificate by its numeric ID. Free read, never reverts on unknown IDs.
    function verifyById(
        uint256 id
    )
        external
        view
        returns (bool valid, bool exists, bool revoked, Certificate memory cert)
    {
        cert = certificates[id];
        exists = cert.exists;
        revoked = cert.revoked;
        valid = exists && !revoked;
    }

    /// @notice Verify a certificate by its keccak256 hash. Free read, never reverts on unknown hashes.
    function verifyByHash(
        bytes32 certHash
    )
        external
        view
        returns (
            bool valid,
            bool exists,
            bool revoked,
            uint256 id,
            Certificate memory cert
        )
    {
        id = idByHash[certHash];
        if (id == 0) {
            return (false, false, false, 0, cert);
        }
        cert = certificates[id];
        exists = cert.exists;
        revoked = cert.revoked;
        valid = exists && !revoked;
    }

    /// @notice Update the issuer display name. Only the owner.
    function setIssuerName(string calldata newName) external onlyOwner {
        require(bytes(newName).length > 0, "Issuer name is empty");
        string memory oldName = issuerName;
        issuerName = newName;
        emit IssuerNameChanged(oldName, newName);
    }
}
