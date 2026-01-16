import React from 'react';
import { CheckCircleOutlined } from '@ant-design/icons';
import { Check } from 'lucide-react';

const ModernStepIndicator = ({ currentStep, theme = 'dark' }) => {
  const steps = [
    { num: 1, label: "Chọn loại" },
    { num: 2, label: "Audio" },
    { num: 3, label: "Thông tin" },
    { num: 4, label: "Thumbnail" },
    { num: 5, label: "Ảnh minh họa" },
    { num: 6, label: "Tạo video" },
  ];

  // Theme configurations
  const themes = {
    dark: {
      background: 'bg-gray-900',
      lineBackground: 'bg-gray-700',
      lineProgress: 'bg-blue-500',
      completedCircle: 'bg-blue-500 text-white shadow-lg shadow-blue-500/50',
      currentCircle: 'bg-blue-500 text-white shadow-lg shadow-blue-500/50 ring-4 ring-blue-500/30',
      upcomingCircle: 'bg-gray-700 text-gray-400 border-2 border-gray-600',
      currentLabel: 'text-blue-400',
      completedLabel: 'text-gray-300',
      upcomingLabel: 'text-gray-500',
    },
    light: {
      background: 'bg-white border border-gray-200',
      lineBackground: 'bg-gray-200',
      lineProgress: 'bg-blue-500',
      completedCircle: 'bg-blue-500 text-white shadow-lg shadow-blue-500/30',
      currentCircle: 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 ring-4 ring-blue-100',
      upcomingCircle: 'bg-white text-gray-500 border-2 border-gray-300',
      currentLabel: 'text-blue-600',
      completedLabel: 'text-gray-700',
      upcomingLabel: 'text-gray-400',
    }
  };

  const currentTheme = themes[theme];

  return (
    <div className={`w-full ${currentTheme.background} rounded-2xl p-6 mb-8 shadow-sm`}>
      <div className="hidden md:flex items-center justify-between relative">
        {/* Background line */}
        <div 
          className={`absolute top-6 left-0 right-0 h-0.5 ${currentTheme.lineBackground}`}
          style={{ 
            left: '3rem', 
            right: '3rem',
            zIndex: 0 
          }} 
        />
        
        {/* Progress line */}
        <div 
          className={`absolute top-6 left-0 h-0.5 ${currentTheme.lineProgress} transition-all duration-500 ease-in-out`}
          style={{ 
            left: '3rem',
            width: `calc(${((currentStep - 1) / (steps.length - 1)) * 100}% - 3rem)`,
            zIndex: 1
          }}
        />

        {steps.map((step, index) => {
          const isCompleted = currentStep > step.num;
          const isCurrent = currentStep === step.num;
          const isUpcoming = currentStep < step.num;

          // Determine circle style based on state
          let circleStyle = currentTheme.upcomingCircle;
          if (isCompleted) circleStyle = currentTheme.completedCircle;
          if (isCurrent) circleStyle = currentTheme.currentCircle;

          // Determine label style based on state
          let labelStyle = currentTheme.upcomingLabel;
          if (isCompleted) labelStyle = currentTheme.completedLabel;
          if (isCurrent) labelStyle = currentTheme.currentLabel;

          return (
            <div key={step.num} className="flex flex-col items-center relative z-10">
              {/* Circle */}
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${circleStyle}`}
              >
                {isCompleted ? (
                  <CheckCircleOutlined className="text-lg" />
                ) : (
                  <span className="text-sm font-semibold">
                    {step.num < 10 ? `0${step.num}` : step.num}
                  </span>
                )}
              </div>

              {/* Label */}
              <span
                className={`text-xs mt-3 text-center font-medium transition-all duration-300 whitespace-nowrap ${labelStyle}`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      {/* Mobile - Horizontal Dots Layout */}
          <div className="md:hidden flex items-center gap-3">
            <span className={`text-sm font-medium mr-2 ${currentTheme.currentLabel}`}>
              Step {currentStep} of {steps.length}
            </span>
            {steps.map((step) => {
              const isCompleted = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              let dotColor = 'bg-gray-600';
              if (isCompleted) {
                dotColor = currentTheme.completedCircle.includes('bg-green') ? 'bg-green-400' :
                           currentTheme.completedCircle.includes('bg-blue') ? 'bg-blue-400' :
                           currentTheme.completedCircle.includes('bg-purple') ? 'bg-purple-400' : 'bg-teal-400';
              }
              if (isCurrent) {
                dotColor = currentTheme.currentCircle.includes('bg-green') ? 'bg-green-500' :
                           currentTheme.currentCircle.includes('bg-blue') ? 'bg-blue-500' :
                           currentTheme.currentCircle.includes('bg-purple') ? 'bg-purple-500' : 'bg-teal-500';
              }

              return (
                <div
                  key={step.num}
                  className={`rounded-full transition-all duration-300 ${
                    isCurrent 
                      ? `w-3 h-3 ${dotColor} ring-4 ${dotColor.replace('bg-', 'ring-')}/30` 
                      : `w-2 h-2 ${dotColor}`
                  }`}
                />
              );
            })}
          </div>
          </div>
  );
};

export default ModernStepIndicator;