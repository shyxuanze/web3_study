import { useState } from 'react';
import wagmiStyles from '../../styles/wagmiActions.module.scss';
import { ethers } from "ethers";


export default function EthersActions_1() {
    const [address, setAddress] = useState('');
    const [displayBalance, setDisplayBalance] = useState('?');
    const [isLoading, setIsLoading] = useState(false);

    const handleAddressChange = (e) => {
        const newAddress = e.target.value;
        setAddress(newAddress);
        // 当用户清空输入框时，立即重置显示余额为'?'
        if (newAddress === '') {
            setDisplayBalance('?');
        }
        // 不在这里触发查询，只在点击按钮或按回车键时查询
    };

    // 按回车键也可以查询
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleQueryBalance();
        }
    };

    // 处理查询余额
    const handleQueryBalance = async () => {
        if (!address) {
            alert('请输入以太坊地址');
            return;
        }

        // 验证地址格式（简单验证）
        if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
            alert('请输入有效的以太坊地址');
            return;
        }

        setIsLoading(true);

        try {
            // 使用ethers.js创建Provider实例，使用Sepolia测试网公共RPC端点
            const provider = new ethers.JsonRpcProvider('https://eth-sepolia.g.alchemy.com/v2/demo');
            // 查询余额
            const balance = await provider.getBalance(address);
            
            // 将余额从wei转换为ETH并格式化为4位小数
            const balanceInEth = Number(ethers.formatEther(balance)).toFixed(4);
            setDisplayBalance(balanceInEth);
        } catch (error) {
            console.error('查询余额失败:', error);
            setDisplayBalance('查询失败');
            alert('查询失败，请检查地址是否正确');
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <div className={wagmiStyles['container']}>
            <h1 className={wagmiStyles['h1']}>1-查询某地址的Sepolia测试网以太坊余额</h1>
            <div className={wagmiStyles['search-container']}>
                <input
                    placeholder='请输入测试网地址'
                    className={wagmiStyles['address-input']}
                    value={address}
                    onChange={handleAddressChange}
                    onKeyDown={handleKeyPress}
                ></input>
                <div className={wagmiStyles['balance-container']}>
                    余额：<span className={wagmiStyles['balance']}>{isLoading ? '加载中...' : displayBalance}</span>ETH
                </div>
                <button
                    className={wagmiStyles['search-button']}
                    onClick={handleQueryBalance}
                    disabled={isLoading}
                >
                    {isLoading ? '查询中...' : '查询余额'}
                </button>
            </div>
        </div>
    );
}