// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Campaign is ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;

    struct Request {
        string description;
        uint256 value;
        bool isUSDC;
        address recipient;
        bool complete;
        uint256 approvalCount;
        mapping(address => bool) approvals;
    }

    struct ContributorInfo {
        uint256 usdc;
        uint256 usdt;
    }

    // Campaign details
    string public name;
    string public description;
    string public image;
    string public category;
    uint256 public targetUSDC;
    uint256 public targetUSDT;
    uint256 public minimumContribution;
    uint256 public deadline;

    // Balances
    uint256 public usdcRaised;
    uint256 public usdtRaised;

    // Token addresses
    IERC20 public immutable USDC;
    IERC20 public immutable USDT;

    // Storage
    mapping(address => ContributorInfo) public contributors;
    address[] public contributorsList;
    Request[] public requests;

    // Events
    event ContributionReceived(address indexed contributor, bool isUSDC, uint256 amount);
    event RequestCreated(uint256 indexed requestId, string description, uint256 value, bool isUSDC, address recipient);
    event RequestApproved(uint256 indexed requestId, address indexed approver);
    event RequestFinalized(uint256 indexed requestId, address recipient, bool isUSDC, uint256 value);

    constructor(
        address _manager,
        uint256 _minimum,
        string memory _name,
        string memory _description,
        string memory _image,
        string memory _category,
        uint256 _targetUSDC,
        uint256 _targetUSDT,
        uint256 _durationDays,
        address _usdc,
        address _usdt
    ) Ownable(_manager) {
        require(_targetUSDC > 0 || _targetUSDT > 0, "Must have at least one target");
        require(_durationDays > 0, "Duration must be positive");

        name = _name;
        description = _description;
        image = _image;
        category = _category;
        targetUSDC = _targetUSDC;
        targetUSDT = _targetUSDT;
        minimumContribution = _minimum;
        deadline = block.timestamp + (_durationDays * 1 days);
        
        USDC = IERC20(_usdc);
        USDT = IERC20(_usdt);
    }

    modifier campaignActive() {
        require(block.timestamp < deadline, "Campaign ended");
        _;
    }

    function contribute(uint256 _amount, bool _isUSDC) external nonReentrant campaignActive {
        require(_amount >= minimumContribution, "Below minimum");

        if (_isUSDC) {
            USDC.safeTransferFrom(msg.sender, address(this), _amount);
            usdcRaised += _amount;
        } else {
            USDT.safeTransferFrom(msg.sender, address(this), _amount);
            usdtRaised += _amount;
        }

        _recordContribution(msg.sender, _amount, _isUSDC);
        emit ContributionReceived(msg.sender, _isUSDC, _amount);
    }

    function _recordContribution(address _contributor, uint256 _amount, bool _isUSDC) private {
        if (contributors[_contributor].usdc == 0 && contributors[_contributor].usdt == 0) {
            contributorsList.push(_contributor);
        }

        if (_isUSDC) {
            contributors[_contributor].usdc += _amount;
        } else {
            contributors[_contributor].usdt += _amount;
        }
    }

    // Create spending request
    function createRequest(
        string calldata _description,
        uint256 _value,
        bool _isUSDC,
        address _recipient
    ) external onlyOwner {
        require(_recipient != address(0), "Invalid recipient");
        
        uint256 requestId = requests.length;
        Request storage newRequest = requests.push();
        
        newRequest.description = _description;
        newRequest.value = _value;
        newRequest.isUSDC = _isUSDC;
        newRequest.recipient = _recipient;
        newRequest.complete = false;
        newRequest.approvalCount = 0;
        
        emit RequestCreated(requestId, _description, _value, _isUSDC, _recipient);
    }

    // Approve request (only contributors)
    function approveRequest(uint256 _index) external {
        Request storage request = requests[_index];
        
        require(contributors[msg.sender].usdc > 0 || contributors[msg.sender].usdt > 0, "Not a contributor");
        require(!request.approvals[msg.sender], "Already approved");
        require(!request.complete, "Request complete");
        
        request.approvals[msg.sender] = true;
        request.approvalCount++;
        
        emit RequestApproved(_index, msg.sender);
    }

    // Finalize request (only manager)
    function finalizeRequest(uint256 _index) external onlyOwner nonReentrant {
        Request storage request = requests[_index];
        
        require(!request.complete, "Request complete");
        require(request.approvalCount > (contributorsList.length / 2), "Not enough approvals");
        
        request.complete = true;
        
        if (request.isUSDC) {
            require(USDC.balanceOf(address(this)) >= request.value, "Insufficient USDC");
            USDC.safeTransfer(request.recipient, request.value);
        } else {
            require(USDT.balanceOf(address(this)) >= request.value, "Insufficient USDT");
            USDT.safeTransfer(request.recipient, request.value);
        }
        
        emit RequestFinalized(_index, request.recipient, request.isUSDC, request.value);
    }

    // Get campaign summary
    function getSummary() external view returns (
        uint256 _minimum,
        uint256 _requestCount,
        uint256 _contributorsCount,
        address _manager,
        string memory _name,
        string memory _description,
        string memory _image,
        string memory _category,
        uint256 _targetUSDC,
        uint256 _targetUSDT,
        uint256 _usdcRaised,
        uint256 _usdtRaised,
        uint256 _deadline
    ) {
        return (
            minimumContribution,
            requests.length,
            contributorsList.length,
            owner(),
            name,
            description,
            image,
            category,
            targetUSDC,
            targetUSDT,
            usdcRaised,
            usdtRaised,
            deadline
        );
    }

    // Get request details
    function getRequest(uint256 _index) external view returns (
        string memory _description,
        uint256 _value,
        bool _isUSDC,
        address _recipient,
        bool _complete,
        uint256 _approvalCount
    ) {
        Request storage request = requests[_index];
        return (
            request.description,
            request.value,
            request.isUSDC,
            request.recipient,
            request.complete,
            request.approvalCount
        );
    }

    // Get contributor info
    function getContribution(address _contributor) external view returns (
        uint256 _usdc,
        uint256 _usdt
    ) {
        return (
            contributors[_contributor].usdc,
            contributors[_contributor].usdt
        );
    }

    function getRequestCount() external view returns (uint256) {
        return requests.length;
    }

    function getContributorsList() external view returns (address[] memory) {
        return contributorsList;
    }
}