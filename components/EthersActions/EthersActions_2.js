import wagmiStyles from '../../styles/wagmiActions.module.scss';
import { useState } from 'react'
import { useAccount } from 'wagmi'
import { ethers } from "ethers";

export default function EthersActions_2() {
    // 状态管理
    const [isPending, setIsPending] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [error, setError] = useState(null);
    const [hash, setHash] = useState('');
    
    // 使用wagmi的useAccount hook获取账户信息
    const { address, isConnected } = useAccount();

    // 发送交易
    async function submit(e) {
        e.preventDefault();

        // 判断当前钱包是否连接
        if (!isConnected) {
            setError('请先连接钱包');
            return;
        }

        try {
            setIsPending(true);
            setIsConfirming(false);
            setIsConfirmed(false);
            setError(null);

            const formData = new FormData(e.target);
            const to = formData.get('address');
            const value = String(formData.get('value'));

            // 验证地址格式
            if (!ethers.isAddress(to)) {
                throw new Error('请输入有效的以太坊地址');
            }

            // 验证发送数量
            if (isNaN(value) || Number(value) <= 0) {
                throw new Error('请输入有效的ETH数量');
            }

            // 创建Provider实例
            const provider = new ethers.BrowserProvider(window.ethereum);
            // 获取签名者（当前连接的钱包）
            const signer = await provider.getSigner();
            
            // 构建交易参数
            const tx = {
                to: to,
                value: ethers.parseEther(value)
            };
            
            console.log('准备发送交易:', tx);
            
            // 发送交易
            const txResponse = await signer.sendTransaction(tx);
            const txHash = txResponse.hash;

            setHash(txHash);
            console.log('交易已提交，哈希:', txHash);

            // 等待交易确认
            setIsConfirming(true);
            const receipt = await txResponse.wait();

            setIsConfirmed(true);
            console.log('交易已确认:', receipt);
        } catch (err) {
            console.error('交易失败:', err);
            setError(err);
        } finally {
            setIsPending(false);
            setIsConfirming(false);
        }
    }

    return (
        <div className={wagmiStyles['container']}>
            <h1 className={wagmiStyles['h1']}>2-发送 ETH 到指定的地址</h1>
            <form onSubmit={submit} className={wagmiStyles['form-container']}>
                <div className={wagmiStyles['input-group']}>
                    <div className={wagmiStyles['input-wrapper']}>
                        <label>接收方地址</label>
                        <input
                            name="address"
                            placeholder="请输入接收方地址"
                            required
                            className={wagmiStyles['form-input']}
                        />
                    </div>
                </div>
                <div className={wagmiStyles['input-group']}>
                    <div className={wagmiStyles['input-wrapper']}>
                        <label>发送数量</label>
                        <input
                            name="value"
                            placeholder="请输入发送的 ETH 数量"
                            required
                            className={wagmiStyles['form-input']}
                            type="number"
                            step="0.0001"
                            min="0"
                        />
                    </div>
                </div>
                <div className={wagmiStyles['button-group']}>
                    <button
                        disabled={isPending}
                        type="submit"
                        className={wagmiStyles['form-button']}
                    >
                        {isPending ? '确认中...' : '发送'}
                    </button>
                </div>
                {(hash || isConfirming || isConfirmed || error) && (
                    <div className={`${wagmiStyles['status-container']} ${error ? wagmiStyles['error'] : ''} ${isConfirmed ? wagmiStyles['success'] : ''}`}>
                        {hash && <div>交易哈希: <span className={wagmiStyles['status']}>{hash}</span></div>}
                        {isConfirming && <div>等待确认...</div>}
                        {isConfirmed && <div>交易已确认</div>}
                        {error && <div>错误: {error || error.shortMessage || error.message}</div>}
                    </div>
                )}
            </form>
        </div>
    );
}