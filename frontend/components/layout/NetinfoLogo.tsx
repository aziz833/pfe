import React from 'react';

const NetinfoLogo = () => {
  return (
    <div style={{padding: '20px 16px', borderBottom: '1px solid #1E293B'}}>
      <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
        <div style={{
          width: '36px', height: '36px',
          background: 'linear-gradient(135deg, #06B6D4, #0891B2)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <span style={{fontSize:'20px'}}>⚡</span>
        </div>
        <div>
          <div style={{
            color: 'white', fontWeight: '800',
            fontSize: '16px', letterSpacing: '0.5px'
          }}>
            <span style={{color:'white'}}>NET</span>
            <span style={{color:'#06B6D4'}}>INFO</span>
          </div>
          <div style={{color:'#94A3B8', fontSize:'9px', letterSpacing:'1px'}}>
            SMA PLATFORM
          </div>
          <div style={{color:'#64748B', fontSize:'8px', fontStyle:'italic'}}>
            Nabeul • 2026
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetinfoLogo;
