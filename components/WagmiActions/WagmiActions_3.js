import { useReadContract } from 'wagmi';
import { useState } from 'react';
import wagmiStyles from '../../styles/wagmiActions.module.scss';

// ERC-20合约的ABI（只包含需要的balanceOf方法）
const erc20Abi = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  }
];

export default function WagmiActions_3() {
  // 状态管理
  const [contractAddress, setContractAddress] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [displayBalance, setDisplayBalance] = useState('?');
  const [tokenSymbol, setTokenSymbol] = useState('Token');
  const [isQuerying, setIsQuerying] = useState(false);

  // 使用useReadContract钩子调用balanceOf方法
  const { refetch: refetchBalance } = useReadContract({
    address: contractAddress || undefined,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [walletAddress || undefined], // 若写成[contractAddress || undefined],实际上是在查询合约地址自己的代币余额，而不是你输入的钱包地址的余额
    enabled: false, // 禁用自动查询
  });

  // 获取代币的decimals信息
  const { refetch: refetchDecimals } = useReadContract({
    address: contractAddress || undefined,
    abi: erc20Abi,
    functionName: 'decimals',
    enabled: false,
  });

  // 获取代币的symbol信息
  const { refetch: refetchSymbol } = useReadContract({
    address: contractAddress || undefined,
    abi: erc20Abi,
    functionName: 'symbol',
    enabled: false,
  });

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
      // 先获取代币的decimals
      // refetchDecimals?.() --可选链操作符--
      // 意思是尝试调用 refetchDecimals 函数如果 refetchDecimals 存在且是一个函数，就执行它
      // 如果 refetchDecimals 不存在（是 null 或 undefined ），则不尝试调用，直接返回 undefined
      const decimalsResult = await refetchDecimals?.() || { data: 18 }; // 默认18位小数
      const decimals = decimalsResult.data || 18;

      // 获取代币的symbol
      const symbolResult = await refetchSymbol?.() || { data: 'Token' };
      const symbol = symbolResult.data || 'Token';
      setTokenSymbol(symbol);

      // 获取查询的余额
      const balanceResult = await refetchBalance?.() || { data: 0 };
      const balance = balanceResult.data;

      // 将余额从最小单位wei转换为可读格式
      if (balance) {
        const formattedBalance = (parseFloat(balance.toString()) / Math.pow(10, decimals)).toFixed(4);
        setDisplayBalance(formattedBalance);
      } else {
        setDisplayBalance('0.0000');
      }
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