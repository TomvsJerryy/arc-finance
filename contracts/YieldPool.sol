// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract YieldPool {
    IERC20 public immutable usdc;
    uint256 public constant APY_BPS = 480; // 4.8%
    uint256 public constant SECONDS_PER_YEAR = 365 days;

    mapping(address => uint256) public deposited;
    mapping(address => uint256) public depositTime;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount, uint256 yield);

    constructor(address _usdc) {
        usdc = IERC20(_usdc);
    }

    function deposit(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");
        _claimYield(msg.sender);
        usdc.transferFrom(msg.sender, address(this), amount);
        deposited[msg.sender] += amount;
        depositTime[msg.sender] = block.timestamp;
        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        require(deposited[msg.sender] >= amount, "Insufficient balance");
        uint256 yield = pendingYield(msg.sender);
        deposited[msg.sender] -= amount;
        depositTime[msg.sender] = block.timestamp;
        usdc.transfer(msg.sender, amount + yield);
        emit Withdrawn(msg.sender, amount, yield);
    }

    function pendingYield(address user) public view returns (uint256) {
        if (deposited[user] == 0) return 0;
        uint256 elapsed = block.timestamp - depositTime[user];
        return (deposited[user] * APY_BPS * elapsed) / (10000 * SECONDS_PER_YEAR);
    }

    function _claimYield(address user) internal {
        uint256 yield = pendingYield(user);
        if (yield > 0 && usdc.balanceOf(address(this)) >= yield) {
            usdc.transfer(user, yield);
        }
        depositTime[user] = block.timestamp;
    }
}
