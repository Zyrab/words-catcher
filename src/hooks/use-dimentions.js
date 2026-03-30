import { useState, useEffect } from "react";
import { Dimensions } from "react-native";

const REF_WIDTH = 390;
const REF_HEIGHT = 844;
const MAX_WIDTH = 500;
const MAX_HEIGHT = 1000;

const getDimensions = (window) => {
    const effectiveWidth = Math.min(window.width, MAX_WIDTH);
    const effectiveHeight = Math.min(window.height, MAX_HEIGHT);

    const widthScale = effectiveWidth / REF_WIDTH;
    const heightScale = effectiveHeight / REF_HEIGHT;

    const scaleIndex = Math.min(widthScale, heightScale);

    return {
        width: window.width,
        height: window.height,

        vw: effectiveWidth / 100,
        vh: effectiveHeight / 100,

        scaleIndex: scaleIndex,
    };
};

/**
 *
 * @returns {object} An object containing:
 * - width: number (current window width)
 * - height: number (current window height)
 * - vw: number (capped viewport width unit)
 * - vh: number (capped viewport height unit)
 * - scaleIndex: number (the robust scaling factor for fonts)
 */
export function useDimensions() {
    const [dimensions, setDimensions] = useState(() => getDimensions(Dimensions.get("window")));

    useEffect(() => {
        const onChange = ({ window }) => {
            setDimensions(getDimensions(window));
        };

        const subscription = Dimensions.addEventListener("change", onChange);

        return () => subscription.remove();
    }, []);
    return dimensions;
}
