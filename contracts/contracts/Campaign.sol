// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title Campaign
/// @notice A crowdfunding campaign that accepts USDC and USDT contributions with
///         manager-created spending requests approved by majority vote of contributors.
/// @dev Inherits ReentrancyGuard for safe token transfers and Ownable for manager-only actions.
///      The campaign manager (owner) is set at deployment by the CampaignFactory.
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

    /// @notice Deploys a new campaign with the given parameters.
    /// @param _manager Address of the campaign manager (becomes the Ownable owner)
    /// @param _minimum Minimum contribution amount (in token decimals)
    /// @param _name Campaign display name
    /// @param _description Campaign description text
    /// @param _image Campaign image URL or IPFS hash
    /// @param _category Campaign category identifier
    /// @param _targetUSDC USDC fundraising target (0 if not accepting USDC)
    /// @param _targetUSDT USDT fundraising target (0 if not accepting USDT)
    /// @param _durationDays Number of days the campaign accepts contributions
    /// @param _usdc Address of the USDC token contract
    /// @param _usdt Address of the USDT token contract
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

    /// @dev Reverts if the campaign deadline has passed.
    modifier campaignActive() {
        require(block.timestamp < deadline, "Campaign ended");
        _;
    }

    /// @notice Contribute USDC or USDT to this campaign.
    /// @dev Transfers tokens from the caller via SafeERC20. The caller must have
    ///      approved this contract to spend at least `_amount` of the chosen token.
    /// @param _amount Amount of tokens to contribute (in token decimals, e.g. 6 for USDC/USDT)
    /// @param _isUSDC True to contribute USDC, false to contribute USDT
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

    /// @dev Records a contribution for the given address. Adds the address to
    ///      contributorsList on first contribution (when both USDC and USDT balances are zero).
    /// @param _contributor Address of the contributor
    /// @param _amount Amount contributed
    /// @param _isUSDC True if the contribution is in USDC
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

    /// @notice Create a spending request to withdraw funds from the campaign.
    /// @dev Only the campaign manager (owner) can create requests. Contributors must
    ///      approve the request via `approveRequest` before it can be finalized.
    /// @param _description Human-readable description of how the funds will be used
    /// @param _value Amount of tokens to withdraw
    /// @param _isUSDC True to withdraw USDC, false to withdraw USDT
    /// @param _recipient Address that will receive the tokens when the request is finalized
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

    /// @notice Approve a spending request. Only contributors can approve.
    /// @dev Each contributor can only approve a given request once. The request must
    ///      not already be finalized.
    /// @param _index Index of the request in the requests array
    function approveRequest(uint256 _index) external {
        Request storage request = requests[_index];

        require(contributors[msg.sender].usdc > 0 || contributors[msg.sender].usdt > 0, "Not a contributor");
        require(!request.approvals[msg.sender], "Already approved");
        require(!request.complete, "Request complete");

        request.approvals[msg.sender] = true;
        request.approvalCount++;

        emit RequestApproved(_index, msg.sender);
    }

    /// @notice Finalize an approved spending request and transfer tokens to the recipient.
    /// @dev Requires that more than 50% of contributors have approved (strict majority).
    ///      Only the campaign manager (owner) can finalize.
    /// @param _index Index of the request in the requests array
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

    /// @notice Returns a summary of the campaign's current state.
    /// @return _minimum Minimum contribution amount
    /// @return _requestCount Number of spending requests created
    /// @return _contributorsCount Number of unique contributors
    /// @return _manager Address of the campaign manager
    /// @return _name Campaign name
    /// @return _description Campaign description
    /// @return _image Campaign image URL
    /// @return _category Campaign category
    /// @return _targetUSDC USDC fundraising target
    /// @return _targetUSDT USDT fundraising target
    /// @return _usdcRaised Total USDC raised so far
    /// @return _usdtRaised Total USDT raised so far
    /// @return _deadline Campaign deadline timestamp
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

    /// @notice Returns details of a specific spending request.
    /// @param _index Index of the request in the requests array
    /// @return _description Request description
    /// @return _value Token amount requested
    /// @return _isUSDC True if the request is for USDC
    /// @return _recipient Address that will receive the tokens
    /// @return _complete Whether the request has been finalized
    /// @return _approvalCount Number of contributors who approved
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

    /// @notice Returns how much a specific address has contributed in USDC and USDT.
    /// @param _contributor Address to query
    /// @return _usdc Amount of USDC contributed
    /// @return _usdt Amount of USDT contributed
    function getContribution(address _contributor) external view returns (
        uint256 _usdc,
        uint256 _usdt
    ) {
        return (
            contributors[_contributor].usdc,
            contributors[_contributor].usdt
        );
    }

    /// @notice Returns the total number of spending requests.
    /// @return Number of requests
    function getRequestCount() external view returns (uint256) {
        return requests.length;
    }

    /// @notice Returns the list of all contributor addresses.
    /// @return Array of contributor addresses
    function getContributorsList() external view returns (address[] memory) {
        return contributorsList;
    }
}
