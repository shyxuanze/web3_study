import wagmiStyles from '../../styles/wagmiActions.module.scss';
import { useState, useEffect } from 'react';
import { ethers, Contract, formatEther } from "ethers";

// // 使用不会有CORS问题的公共RPC端点
// const SEPOLIA_RPC = 'https://eth-sepolia.g.alchemy.com/v2/demo'; // Alchemy的公共端点

// ERC-20标准Transfer事件ABI
const erc20Abi = [
    {
        inputs: [
            {
                indexed: true,
                name: "from",
                type: "address",
            },
            {
                indexed: true,
                name: "to",
                type: "address"
            },
            {
                indexed: false, // ERC-20的value参数通常不是indexed的
                name: "value", // 将tokenId改为value
                type: "uint256",
            },
        ],
        name: "Transfer",
        type: "event",
    }
]

export default function EthersActions_5() {

    // 合约地址
    const contractAddress = '0xc8Ee89b1f780c4c6F17957347902A012E8A6b396';
    // 状态管理
    const [isListening, setIsListening] = useState(false);
    const [lastEvent, setLastEvent] = useState(null);

    // 将事件监听移到useEffect中，确保只创建一次监听器
    useEffect(() => {
        console.log('设置事件监听器...');
        
        // 检查window.ethereum是否存在
        if (!window.ethereum) {
            console.error('未检测到MetaMask或其他以太坊钱包');
            return;
        }
        
        // 初始化provider和contract
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new Contract(contractAddress, erc20Abi, provider);
        
        // 设置状态为正在监听
        setIsListening(true);
        
        // 创建事件监听函数
        const handleTransfer = (from, to, value, event) => {
            console.log('Ethers:New logs!', event);
            // 创建事件数据对象
            const eventData = {
                from: from,
                to: to,
                value: formatEther(value),
                blockNumber: event.log.blockNumber,
                transactionHash: event.log.transactionHash,
                timestamp: new Date().toLocaleString()
            };
            // 更新状态，只显示最新的事件
            setLastEvent(eventData);
        };
        
        // 开始监听
        contract.on("Transfer", handleTransfer);
        
        // 组件卸载时取消监听
        return () => {
            console.log('取消事件监听器...');
            // 正确移除事件监听器
            contract.off("Transfer", handleTransfer);
            setIsListening(false);
        };
    }, []); // 空依赖数组，确保只在组件挂载时执行一次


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