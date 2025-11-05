import { useState } from 'react';
import wagmiStyles from '../../styles/wagmiActions.module.scss';
import { createPublicClient, http } from 'viem'
import { sepolia } from 'viem/chains'

const publicClient = createPublicClient({
    chain: sepolia,
    transport: http()
})


export default function ViemActions_3() {
    // 状态管理
    const [contractAddress, setContractAddress] = useState('');
    const [walletAddress, setWalletAddress] = useState('');
    const [displayBalance, setDisplayBalance] = useState('?');
    const [tokenSymbol, setTokenSymbol] = useState('Token');
    const [isQuerying, setIsQuerying] = useState(false);

    const wagmiContract = {
        address: contractAddress,
        abi: [
            {
                inputs: [{ name: 'owner', type: 'address' }],
                name: 'balanceOf',
                outputs: [{ name: '', type: 'uint256' }],
                stateMutability: 'view',
                type: 'function',
            },
            {
                inputs: [],
                name: 'symbol',
                outputs: [{ name: '', type: 'string' }],
                stateMutability: 'view',
                type: 'function',
            },
            {
                inputs: [],
                name: 'decimals',
                outputs: [{ name: '', type: 'uint8' }],
                stateMutability: 'view',
                type: 'function',
            }
        ],
    }

    // 验证地址格式
    const isValidAddress = (address) => {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    };

    // 处理查询
    const handleQueryBalance = async () => {
        // 验证地址
        if (!contractAddress || !walletAddress) {
            alert('请输入合约地址和钱包地址');
            return;
        }

        if (!isValidAddress(contractAddress) || !isValidAddress(walletAddress)) {
            alert('请输入有效的合约地址和钱包地址');
            return;
        }

        // 查询中...
        setIsQuerying(true);

        try {

            const [symbol, balance, decimals] = await Promise.all([
                publicClient.readContract({
                    ...wagmiContract,
                    functionName: 'symbol',
                }),

                publicClient.readContract({
                    ...wagmiContract,
                    functionName: 'balanceOf',
                    args: [walletAddress],
                }),

                publicClient.readContract({
                    ...wagmiContract,
                    functionName: 'decimals',
                }),
            ])

            console.log(symbol, balance, decimals); // 打印查询到的symbol、余额和小数位数

            // 将余额从最小单位转换为可读格式
            const readableBalance = Number(balance) / Math.pow(10, decimals);

            // 更新状态
            setTokenSymbol(symbol);
            setDisplayBalance(readableBalance.toFixed(4)); // 保留4位小数

        } catch (error) {
            console.error('查询余额失败:', error);
            setDisplayBalance('查询失败');
            alert('查询失败，请检查合约地址是否正确');
        } finally {
            // 查询结束
            setIsQuerying(false);
        }
    };

    // 处理回车查询
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleQueryBalance();
        }
    };

    return (
        <div className={wagmiStyles['container']}>
            <h1 className={wagmiStyles['h1']}>3-ERC-20代币余额查询</h1>
            <div className={wagmiStyles['search-container']}>
                <input
                    placeholder='请输入ERC-20合约地址'
                    className={wagmiStyles['address-input']}
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    onKeyDown={handleKeyPress}
                />
                <input
                    placeholder='请输入钱包地址'
                    className={wagmiStyles['address-input']}
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    onKeyDown={handleKeyPress}
                />
                <button
                    className={wagmiStyles['search-button']}
                    onClick={handleQueryBalance}
                    disabled={isQuerying}
                >
                    {isQuerying ? '查询中...' : '查询余额'}
                </button>
            </div>
            <div className={wagmiStyles['balance-container']} style={{ marginTop: '20px' }}>
                余额：<span className={wagmiStyles['balance']}>{displayBalance}</span> {tokenSymbol}
            </div>
        </div>
    );
}