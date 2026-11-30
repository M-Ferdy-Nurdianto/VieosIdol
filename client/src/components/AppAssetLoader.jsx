import React, { useEffect, useState } from 'react';
import { LOCAL_MEMBER_IMAGES } from '../utils/memberImages';

const BOOT_IMAGES = [
    '/photo/hero/hero.webp',
    '/photo/about/about-hero.webp',
    '/logos/vieos.webp',
    '/assets/qris.webp',
    ...LOCAL_MEMBER_IMAGES
];

const preloadImage = (src) =>
    new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve();
        image.onerror = () => resolve();
        image.src = src;
    });

const AppAssetLoader = ({ children }) => {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadAssets = async () => {
            await Promise.all(BOOT_IMAGES.map(preloadImage));
            if (isMounted) {
                setIsReady(true);
            }
        };

        loadAssets();

        return () => {
            isMounted = false;
        };
    }, []);

    return children;
};

export default AppAssetLoader;
