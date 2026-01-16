import React from 'react';
import styled from 'styled-components';

const Loader = ({ theme = 'light' }) => {
  return (
    <StyledWrapper theme={theme}>
      <div className="loader">
        <span className="bar" />
        <span className="bar" />
        <span className="bar" />
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .loader {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .bar {
    display: inline-block;
    width: 4px;
    height: 20px;
    background-color: ${props => 
      props.theme === 'dark' 
        ? 'rgba(255, 255, 255, 0.5)' 
        : 'rgba(59, 130, 246, 0.5)'
    };
    border-radius: 10px;
    animation: scale-up4 1s linear infinite;
  }

  .bar:nth-child(2) {
    height: 35px;
    margin: 0 5px;
    animation-delay: .25s;
  }

  .bar:nth-child(3) {
    animation-delay: .5s;
  }

  @keyframes scale-up4 {
    20% {
      background-color: ${props => 
        props.theme === 'dark' 
          ? '#ffffff' 
          : '#3b82f6'
      };
      transform: scaleY(1.5);
    }

    40% {
      transform: scaleY(1);
    }
  }
`;

export default Loader;