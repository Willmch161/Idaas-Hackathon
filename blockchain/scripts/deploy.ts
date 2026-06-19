import { ethers } from 'hardhat';

async function main() {
    const AuditTrail = await ethers.getContractFactory('AuditTrail');
    const contract = await AuditTrail.deploy();
    await contract.waitForDeployment();
    
    console.log('Contract deployed to:', await contract.getAddress());
    // Salin address ini ke file .env backend!
}

main().catch(console.error);
