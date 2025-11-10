const createSnowflake = (container, onRemove) => {
    const flake = document.createElement('div');
    flake.className = 'snowflake';

    const left = Math.random() * 100;
    flake.style.left = `${left}%`;

    const size = 8 + Math.random() * 6;
    flake.style.width = `${size}px`;
    flake.style.height = `${size * (10 / 11)}px`;

    // const duration = 2 + Math.random() * 5; // 1.5 до 4 секунд
    // const duration = 4 + Math.random() * 6; // от 4 до 10 секунд
    const duration = 12.5 + Math.random() * 8; // от 12.5 секунд
    flake.style.animationDuration = `${duration}s`;

    container.appendChild(flake);

    const remove = () => {
        if (flake.parentNode === container) {
            container.removeChild(flake);
            onRemove();
        }
    };

    setTimeout(remove, duration * 1000);
};

export const vSnow = {
    mounted(el) {
        let snowInterval = null;
        let container = null;
        let activeFlakes = 0;

        const startSnow = () => {
            if (snowInterval) return;

            if (!container) {
                container = document.createElement('div');
                container.className = 'snow-container';
                el.appendChild(container);
                activeFlakes = 0;
            }

            snowInterval = setInterval(() => {
                if (container) {
                    activeFlakes++;
                    createSnowflake(container, () => {
                        activeFlakes--;
                        tryRemoveContainer();
                    });
                }
            }, 150);
        };

        const tryRemoveContainer = () => {
            if (!snowInterval && activeFlakes <= 0 && container) {
                container.remove();
                container = null;
            }
        };

        const stopSnow = () => {
            if (snowInterval) {
                clearInterval(snowInterval);
                snowInterval = null;
            }
            tryRemoveContainer();
        };

        el.addEventListener('mouseenter', startSnow);
        el.addEventListener('mouseleave', stopSnow);

        el._snowCleanup = () => {
            el.removeEventListener('mouseenter', startSnow);
            el.removeEventListener('mouseleave', stopSnow);
            if (snowInterval) {
                clearInterval(snowInterval);
                snowInterval = null;
            }
            if (container) {
                container.remove();
                container = null;
            }
        };
    },

    unmounted(el) {
        if (el._snowCleanup) {
            el._snowCleanup();
        }
    }
};