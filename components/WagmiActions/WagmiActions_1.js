import { useBalance } from 'wagmi';
import { useState } from 'react';
import wagmiStyles from '../../styles/wagmiActions.module.scss';

export default function WagmiActions_1() {
    const [address, setAddress] = useState('');
    const [displayBalance, setDisplayBalance] = useState('?');
    const [isLoading, setIsLoading] = useState(false);

    // 使用useBalance钩子，设置enabled为false避免自动查询，只在调用refetch时传入地址
    const {
        isError,
        refetch,
    } = useBalance({
        address: address,
        enabled: false, // 禁用自动查询，只通过refetch手动触发
    });

    const handleAddressChange = (e) => {
        const newAddress = e.target.value;
        setAddress(newAddress);
        // 当用户清空输入框时，立即重置显示余额为'?'
        if (newAddress === '') {
            setDisplayBalance('?');
        }
        // 不在这里触发查询，只在点击按钮或按回车键时查询
    };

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
            // 在refetch时传入当前地址，确保查询正确的地址
            const result = await refetch({ address });

            if (result.data) {
                // 将余额从wei转换为ETH并格式化为4位小数
                const balanceInEth = (parseFloat(result.data.value.toString()) / 1e18).toFixed(4);
                setDisplayBalance(balanceInEth);
            } else if (isError) {
                setDisplayBalance('查询失败');
            }
        } catch (error) {
            console.error('查询余额失败:', error);
            setDisplayBalance('查询失败');
        } finally {
            setIsLoading(false);
        }
    };

    // 按回车键也可以查询
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleQueryBalance();
        }
    };

    return (
        <div className={wagmiStyles['container']}>
            <h1 className={wagmiStyles['h1']}>1-查询某地址的以太坊余额</h1>
            <div className={wagmiStyles['search-container']}>
                <input
                    placeholder='请输入地址'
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