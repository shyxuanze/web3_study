import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import headerStyles from '../styles/header.module.scss';
import WagmiActions from '../components/WagmiActions/index.js';
import ViemActions from '../components/ViemActions/index.js';
import EthersActions from '../components/EthersActions/index.js';

export default function Home() {
  // 设置状态，默认显示'wagmi'组件
  const [activeComponent, setActiveComponent] = useState('wagmi');

  // 根据状态渲染对应的组件
  const renderActiveComponent = () => {
    switch (activeComponent) {
      case 'wagmi':
        return <WagmiActions />;
      case 'viem':
        return <ViemActions />;
      case 'ethers':
        return <EthersActions />;
      default:
        return <WagmiActions />;
    }
  };

  return (
    <>
      <div className={headerStyles['header']}>
        <div className={headerStyles['header-left']}>
          我的第一个web3应用
        </div>
        <ConnectButton/>
      </div>
      <div className={headerStyles['button-container']}>
        {/* 组件：WagmiActions */}
        <button 
          className={`${headerStyles['wagmi-button']} ${activeComponent === 'wagmi' ? headerStyles['active-button'] : ''}`}
          onClick={() => setActiveComponent('wagmi')}
        >
          wagmi
        </button>
        {/* 组件：ViemActions */}
        <button 
          className={`${headerStyles['viem-button']} ${activeComponent === 'viem' ? headerStyles['active-button'] : ''}`}
          onClick={() => setActiveComponent('viem')}
        >
          viem
        </button>
        {/* 组件：EthersActions */}
        <button 
          className={`${headerStyles['ether-button']} ${activeComponent === 'ethers' ? headerStyles['active-button'] : ''}`}
          onClick={() => setActiveComponent('ethers')}
        >
          ethers
        </button>
      </div>
      {/* 渲染当前激活的组件 */}
      <div className={headerStyles['component-container']}>
        {renderActiveComponent()}
      </div>
    </>
  );
}
