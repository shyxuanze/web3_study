import { useAccount } from 'wagmi';
import { useState } from 'react';
import { createWalletClient, custom, publicActions, parseUnits, createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import wagmiStyles from '../../styles/wagmiActions.module.scss';


export default function ViemActions_4() {
  // 获取当前连接的账户信息
  const { address, isConnected } = useAccount();
  
  // 状态管理
  const [tokenAddress, setTokenAddress] = useState('');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // 创建钱包客户端和公共客户端
  let walletClient = null;
  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http()
  });
  
  // ERC20代币ABI (简化版，只包含必要的函数)
  const erc20Abi = [
    // transfer函数
    {
      inputs: [
        { name: 'to', type: 'address' },
        { name: 'value', type: 'uint256' }
      ],
      name: 'transfer',
      outputs: [{ name: '', type: 'bool' }],
      stateMutability: 'nonpayable',
      type: 'function'
    },
    // decimals函数
    {
      inputs: [],
      name: 'decimals',
      outputs: [{ name: '', type: 'uint8' }],
      stateMutability: 'view',
      type: 'function'
    }
  ];


  // 转账功能
  const handleTransfer = async () => {
    if (!isConnected) {
      setError('请先连接钱包');
      return;
    }
    
    if (!tokenAddress || !recipient || !amount) {
      setError('请填写所有字段');
      return;
    }
    
    // 简单的地址格式验证
    if (tokenAddress.length !== 42 || !tokenAddress.startsWith('0x')) {
      setError('请输入有效的代币合约地址');
      return;
    }
    
    if (recipient.length !== 42 || !recipient.startsWith('0x')) {
      setError('请输入有效的接收方地址');
      return;
    }
    
    // 验证金额
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('请输入有效的转账金额');
      return;
    }

    try {
      setError('');
      setStatus('处理中...');
      setIsPending(true);
      setIsSuccess(false);
      
      // 初始化walletClient
      if (typeof window !== 'undefined' && window.ethereum) {
        walletClient = createWalletClient({
          chain: sepolia,
          transport: custom(window.ethereum)
        }).extend(publicActions);
      }
      
      if (!walletClient) {
        throw new Error('无法初始化钱包客户端，请确保MetaMask或其他钱包已安装');
      }
      
      // 获取代币的decimals
      const decimals = await publicClient.readContract({
        address: tokenAddress,
        abi: erc20Abi,
        functionName: 'decimals'
      });
      
      // 将金额转换为最小单位（考虑decimals）
      const amountInSmallestUnit = parseUnits(amount, decimals);
      
      // 执行转账 - 显式指定从RainbowKit连接的钱包地址发送交易
      const tx = await walletClient.writeContract({
        address: tokenAddress,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [recipient, amountInSmallestUnit],
        account: address, // 显式指定发送方地址为从RainbowKit连接的账户
      });
      
      setStatus('等待交易确认...');
      
      // 等待交易确认
      await publicClient.waitForTransactionReceipt({ hash: tx });
      
      setStatus('');
      setIsSuccess(true);
      // 可以在这里重置表单或执行其他操作

    } catch (err) {
      console.error('转账失败:', err);
      setError('转账失败: ' + (err.message || String(err)));
      setStatus('');
    } finally {
      setIsPending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleTransfer();
  };

  return (
    <div className={wagmiStyles['container']}>
      <h1 className={wagmiStyles['h1']}>4-ERC-20代币转账</h1>
      <form onSubmit={handleSubmit} className={wagmiStyles['form-container']}>
        <div className={wagmiStyles['input-group']}>
          <div className={wagmiStyles['input-wrapper']}>
            <label>代币合约地址</label>
            <input
              type="text"
              value={tokenAddress}
              onChange={(e) => setTokenAddress(e.target.value)}
              placeholder="请输入代币合约地址"
              className={wagmiStyles['form-input']}
              required
            />
          </div>
        </div>

        <div className={wagmiStyles['input-group']}>
          <div className={wagmiStyles['input-wrapper']}>
            <label>接收地址</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="请输入接收方钱包地址"
              className={wagmiStyles['form-input']}
              required
            />
          </div>
        </div>

        <div className={wagmiStyles['input-group']}>
          <div className={wagmiStyles['input-wrapper']}>
            <label>转账金额</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="请输入转账金额"
              className={wagmiStyles['form-input']}
              step="0.0001"
              min="0"
              required
            />
          </div>
        </div>

        <div className={wagmiStyles['button-group']}>
          <button
            type="submit"
            disabled={isPending}
            className={wagmiStyles['form-button']}
          >
            {isPending ? '转账中...' : '执行转账'}
          </button>
        </div>

        {(status || error || isSuccess ) && (
          <div className={`${wagmiStyles['status-container']} ${error ? wagmiStyles['error'] : ''} ${isSuccess ? wagmiStyles['success'] : ''}`}>
            {status && <div>{status}</div>}
            {error && <div>错误: {error}</div>}
            {isSuccess && <div>转账成功！</div>}
          </div>
        )}
      </form>
    </div>
  );
}