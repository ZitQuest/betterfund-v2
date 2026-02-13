// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Campaign.sol";

/// @title CampaignFactory
/// @notice Factory contract that deploys new Campaign instances and tracks them by creator.
/// @dev Stores the USDC and USDT token addresses at construction time and passes them
///      to each new Campaign. All deployed campaigns are stored in an array and indexed
///      by creator address.
contract CampaignFactory {
    Campaign[] public deployedCampaigns;
    mapping(address => Campaign[]) public campaignsByCreator;

    address public immutable USDC;
    address public immutable USDT;

    event CampaignCreated(
        address indexed campaign,
        address indexed creator,
        string name,
        string category
    );

    /// @notice Deploys the factory with the addresses of the accepted stablecoins.
    /// @param _usdc Address of the USDC token contract
    /// @param _usdt Address of the USDT token contract
    constructor(address _usdc, address _usdt) {
        require(_usdc != address(0) && _usdt != address(0), "Invalid token addresses");
        USDC = _usdc;
        USDT = _usdt;
    }

    /// @notice Creates and deploys a new Campaign contract.
    /// @dev The caller (msg.sender) becomes the campaign manager (owner).
    ///      At least one of _targetUSDC or _targetUSDT must be greater than zero.
    /// @param _minimum Minimum contribution amount (in token decimals)
    /// @param _name Campaign display name
    /// @param _description Campaign description text
    /// @param _image Campaign image URL or IPFS hash
    /// @param _category Campaign category identifier (e.g. "tech", "art", "social")
    /// @param _targetUSDC USDC fundraising target (set to 0 if not accepting USDC)
    /// @param _targetUSDT USDT fundraising target (set to 0 if not accepting USDT)
    /// @param _durationDays Number of days the campaign will accept contributions
    function createCampaign(
        uint256 _minimum,
        string memory _name,
        string memory _description,
        string memory _image,
        string memory _category,
        uint256 _targetUSDC,
        uint256 _targetUSDT,
        uint256 _durationDays
    ) external {
        Campaign newCampaign = new Campaign(
            msg.sender,
            _minimum,
            _name,
            _description,
            _image,
            _category,
            _targetUSDC,
            _targetUSDT,
            _durationDays,
            USDC,
            USDT
        );

        deployedCampaigns.push(newCampaign);
        campaignsByCreator[msg.sender].push(newCampaign);

        emit CampaignCreated(address(newCampaign), msg.sender, _name, _category);
    }

    /// @notice Returns all campaigns ever deployed by this factory.
    /// @return Array of Campaign contract instances
    function getDeployedCampaigns() external view returns (Campaign[] memory) {
        return deployedCampaigns;
    }

    /// @notice Returns all campaigns created by a specific address.
    /// @param _creator Address of the campaign creator
    /// @return Array of Campaign contract instances created by `_creator`
    function getCampaignsByCreator(address _creator) external view returns (Campaign[] memory) {
        return campaignsByCreator[_creator];
    }

    /// @notice Returns the total number of deployed campaigns.
    /// @return Number of campaigns
    function getDeployedCampaignsCount() external view returns (uint256) {
        return deployedCampaigns.length;
    }
}
