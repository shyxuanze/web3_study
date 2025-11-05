import { useReadContract, useAccount, useWriteContract } from 'wagmi';
import { useState } from 'react';
import { parseUnits } from 'viem';
import wagmiStyles from '../../styles/wagmiActions.module.scss';

// ERC20标准ABI（只包含transfer方法）
const erc20Abi = [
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
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function'
  }
];

export default function WagmiActions_4() {
  // 获取当前连接的账户信息
  const { address, isConnected } = useAccount();

  // 状态管理
  const [tokenAddress, setTokenAddress] = useState('');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const { writeContract, isPending, isSuccess } = useWriteContract();

  // 获取代币小数位
  const { data: decimals } = useReadContract({
    abi: erc20Abi,
    address: tokenAddress && tokenAddress.length === 42 ? tokenAddress : undefined,
    functionName: 'decimals',
    enabled: !!tokenAddress,
  });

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

      // 计算转账金额（考虑小数位）
      const parsedAmount = parseUnits(amount, decimals || 18);

      // 执行转账 - 在Wagmi v2中，writeContract直接处理交易提交
      // 不需要await或.then()，因为它内部会处理钱包交互和交易提交
      writeContract({
        abi: erc20Abi,
        address: tokenAddress,
        functionName: 'transfer',
        args: [recipient, parsedAmount],
      });

      // 注意：在Wagmi v2中，交易哈希不会立即返回
      // 这里我们只设置状态，表示交易正在处理中
      // 钱包会弹出确认窗口，用户确认后交易才会被提交
      setStatus('等待交易确认...');
      setStatus('');

    } catch (err) {
      console.error('转账失败:', err);
      setError('转账失败: ' + (err.message || String(err)));
      setStatus('');
      setTransactionHash(null);
    } finally {
      setStatus('');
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

        {(status || error || isSuccess) && (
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