import wagmiStyles from '../../styles/wagmiActions.module.scss';
import { useSendTransaction, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'

export default function WagmiActions_2() {
    const {
        data: hash,
        error,
        isPending,
        sendTransaction
    } = useSendTransaction()

    async function submit(e) {
        e.preventDefault()
        const formData = new FormData(e.target)
        const to = formData.get('address')
        const value = String(formData.get('value'))
        sendTransaction({ to, value: parseEther(value) })
    }

    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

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
                        {error && <div>错误: {error.shortMessage || error.message}</div>}
                    </div>
                )}
            </form>
        </div>
    );
}