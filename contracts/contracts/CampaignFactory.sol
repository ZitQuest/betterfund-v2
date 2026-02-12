// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Campaign.sol";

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
    
    constructor(address _usdc, address _usdt) {
        require(_usdc != address(0) && _usdt != address(0), "Invalid token addresses");
        USDC = _usdc;
        USDT = _usdt;
    }
    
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
    
    function getDeployedCampaigns() external view returns (Campaign[] memory) {
        return deployedCampaigns;
    }
    
    function getCampaignsByCreator(address _creator) external view returns (Campaign[] memory) {
        return campaignsByCreator[_creator];
    }
    
    function getDeployedCampaignsCount() external view returns (uint256) {
        return deployedCampaigns.length;
    }
}