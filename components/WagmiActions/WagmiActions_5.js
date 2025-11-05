import wagmiStyles from '../../styles/wagmiActions.module.scss';
// import { useWatchContractEvent } from 'wagmi';
import { watchContractEvent, createConfig, http } from '@wagmi/core'
import { sepolia } from '@wagmi/core/chains'
import { useState, useEffect } from 'react';
import { formatEther } from 'viem';

// 使用不会有CORS问题的公共RPC端点
const SEPOLIA_RPC = 'https://eth-sepolia.g.alchemy.com/v2/demo'; // Alchemy的公共端点

// ERC20 ABI - 包含Transfer事件
const erc20Abi = [
    {
        type: 'event',
        name: 'Transfer',
        inputs: [
            { indexed: true, name: 'from', type: 'address' },
            { indexed: true, name: 'to', type: 'address' },
            { indexed: false, name: 'value', type: 'uint256' },
        ],
    }
];

const config = createConfig({
    chains: [sepolia],
    transports: {
        [sepolia.id]: http(SEPOLIA_RPC), // 指定RPC URL以避免默认的CORS问题
    },
})

export default function WagmiActions_5() {
    // 合约地址
    const contractAddress = '0xc8Ee89b1f780c4c6F17957347902A012E8A6b396';

    // 状态管理
    const [isListening, setIsListening] = useState(false);
    const [lastEvent, setLastEvent] = useState(null);


    // 组件挂载时设置为监听状态
    useEffect(() => {
        console.log('设置事件监听器...');
        setIsListening(true);

        // 在useEffect内部创建监听器并保存取消函数
        const unwatch = watchContractEvent(config, {
            abi: erc20Abi,
            address: contractAddress,
            eventName: 'Transfer',
            enabled: true, // 确保监听器始终启用
            // 明确指定chainId，默认使用Sepolia测试网
            chainId: 11155111, // Sepolia测试网的chainId
            pollingInterval: 3_000, // 增加轮询间隔以减少请求频率，避免429错误
            onLogs(logs) {
                console.log('Wagmi:New logs!', logs)
                // 确保logs数组存在且不为空
                if (logs && logs.length > 0) {
                    // 只处理最新的事件（最后一个）
                    const latestLog = logs[logs.length - 1];

                    if (latestLog && latestLog.args) {
                        // 提取事件参数
                        const { args, blockNumber, transactionHash } = latestLog;

                        // 格式化事件数据
                        const eventData = {
                            from: args.from,
                            to: args.to,
                            value: formatEther(args.value),
                            blockNumber: blockNumber,
                            transactionHash: transactionHash,
                            timestamp: new Date().toLocaleString()
                        };
                        // 更新状态，只显示最新的事件
                        setLastEvent(eventData);
                    }
                } else {
                    console.log('没有收到新的事件');
                }
            }
        });

        // 组件卸载时取消监听
        return () => {
            console.log('取消事件监听器...');
            setIsListening(false);
            unwatch();
        };
    }, []); // 空依赖数组确保只在组件挂载时执行一次

    return (
        <div className={wagmiStyles['container']}>
            <h1 className={wagmiStyles['h1']}>5-监听ERC-20合约的Transfer事件</h1>

            <div className={wagmiStyles['form-container']}>
                {/* 监听状态和合约信息 */}
                <div className={wagmiStyles['status-container']}>
                    <div className={wagmiStyles['input-group']}>
                        <div className={wagmiStyles['input-wrapper']}>
                            <label>监听合约地址</label>
                            <input
                                type="text"
                                value={contractAddress}
                                readOnly
                                className={wagmiStyles['form-input']}
                            />
                        </div>
                    </div>

                    <div className={wagmiStyles['input-group']}>
                        <div className={wagmiStyles['input-wrapper']}>
                            <label>监听状态</label>
                            <div className={`${wagmiStyles['status']} ${isListening ? wagmiStyles['success'] : wagmiStyles['error']}`}>
                                {isListening ? '正在监听...' : '未监听'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 最新事件展示 */}
                <div className={wagmiStyles['input-group']}>
                    <h4>最新Transfer事件</h4>
                    {lastEvent ? (
                        <div className={wagmiStyles['event-details']}>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>Tx:</span>
                                <span className={wagmiStyles['event-value']}>{lastEvent.transactionHash}</span>
                            </div>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>From:</span>
                                <span className={wagmiStyles['event-value']}>{lastEvent.from}</span>
                            </div>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>To:</span>
                                <span className={wagmiStyles['event-value']}>{lastEvent.to}</span>
                            </div>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>Amount:</span>
                                <span className={wagmiStyles['event-value']}>{parseFloat(lastEvent.value).toFixed(6)}</span>
                            </div>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>Block:</span>
                                <span className={wagmiStyles['event-value']}>{lastEvent.blockNumber}</span>
                            </div>
                            <div className={wagmiStyles['event-row']}>
                                <span className={wagmiStyles['event-label']}>Time:</span>
                                <span className={wagmiStyles['event-value']}>{lastEvent.timestamp}</span>
                            </div>
                        </div>
                    ) : (
                        <div className={wagmiStyles['no-events']}>暂无事件</div>
                    )}
                </div>
            </div>
        </div>
    );
}