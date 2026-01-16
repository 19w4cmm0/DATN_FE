import React, { useRef, useEffect, useState } from "react";

// ScrollList Component - Đơn giản hóa
function ScrollList({ children, itemHeight = 180, containerHeight = 600 }) {
  const listRef = useRef(null);
  const [focusedIndex, setFocusedIndex] = useState(0);

  useEffect(() => {
    const updateFocusedItem = () => {
      if (!listRef.current) return;

      const container = listRef.current;
      const children = Array.from(container.children);
      const scrollTop = container.scrollTop;
      const containerCenter = container.clientHeight / 2;

      let closestItemIndex = 0;
      let minDistanceToCenter = Infinity;

      children.forEach((child, index) => {
        const itemTop = child.offsetTop;
        const actualItemHeight = child.offsetHeight;
        const itemCenter = itemTop + actualItemHeight / 2;
        const distanceToCenter = Math.abs(
          itemCenter - scrollTop - containerCenter
        );

        if (distanceToCenter < minDistanceToCenter) {
          minDistanceToCenter = distanceToCenter;
          closestItemIndex = index;
        }
      });

      setFocusedIndex(closestItemIndex);
    };

    updateFocusedItem();

    const listElement = listRef.current;
    if (listElement) {
      listElement.addEventListener("scroll", updateFocusedItem);
    }

    return () => {
      if (listElement) {
        listElement.removeEventListener("scroll", updateFocusedItem);
      }
    };
  }, [children]);

  const childrenArray = React.Children.toArray(children);

  return (
    <div
      ref={listRef}
      className="scroll-list-wrp mx-auto w-full overflow-y-auto"
      style={{
        height: `${containerHeight}px`,
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      <style>{`
        .scroll-list-wrp::-webkit-scrollbar {
          display: none;
        }
        
        .scroll-list-item {
          transition: opacity 0.35s ease-out, transform 0.35s ease-out;
          will-change: opacity, transform;
        }
      `}</style>

      {childrenArray.map((child, index) => {
        let opacity = 0;
        let scale = 0.7;
        let zIndex = 0;

        if (index === focusedIndex) {
          opacity = 1;
          scale = 1;
          zIndex = 10;
        } else if (index === focusedIndex + 1) {
          opacity = 1;
          scale = 0.95;
          zIndex = 5;
        } else {
          const isWithinVisibleRange = Math.abs(index - focusedIndex) <= 2;
          if (isWithinVisibleRange) {
            opacity = 1;
            scale = 1;
            zIndex = 0;
          }
        }

        return (
          <div
            key={index}
            className="scroll-list-item mx-auto px-4"
            style={{
              minHeight: `${itemHeight}px`,
              opacity,
              transform: `scale(${scale})`,
              zIndex,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

// ScrollList.Item - Component con để dễ sử dụng
ScrollList.Item = ({ title,name, content, bgColor = "bg-blue-500", textColor, onClick  }) => {
  // Kiểm tra nếu bgColor là hex code hoặc Tailwind class
  const isHexColor = bgColor?.startsWith("#");
  const isTailwindClass = bgColor?.startsWith("bg-");

  // Tự động chọn màu chữ nếu không được truyền vào
  let finalTextColor = textColor;
  if (!finalTextColor) {
    if (isHexColor) {
      // Tính độ sáng của màu hex để chọn màu chữ phù hợp
      const hex = bgColor.replace("#", "");
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      finalTextColor = brightness > 128 ? "text-gray-900" : "text-white";
    } else {
      finalTextColor = "text-white";
    }
  }

  return (
    <div
      onClick={onClick}
      className={`${isTailwindClass ? bgColor : ""} rounded-3xl p-8`}
      style={{
        height: "160px",
        backgroundColor: isHexColor ? bgColor : undefined,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <h2
        className={`text-1xl font-bold  ${finalTextColor} hover:brightness-200 transition-all duration-300`}
        style={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          cursor: "pointer",
        }}
      >
        {name || title}
      </h2>
      <p
        className={`text-lg ${finalTextColor} opacity-90 hover:brightness-155 transition-all duration-300`}
        style={{
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          position: "relative",
          paddingBottom: "0.5em",
          maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 60%, transparent 100%)",
        }}
      >
        {content}
      </p>
    </div>
  );
};
export default ScrollList;
