console.log("content.js runnin'");

function runDeluluMode() {
    console.log('first');
    null;
};

function initTimeline() {
    console.log("init timeline");

    const HIDE_SELECTOR = 'div[role="group"][aria-label*="views"]';
    const NUMBER_SELECTOR = 'span[data-testid="app-text-transition-container"]';
    const FOLLOWER_SELECTOR = 'a[href$="/verified_followers"]';
    const TWEET_VIEWS_SELECTOR = 'span[data-testid="app-text-transition-container"]';

    function hideAllStats() {
        const allStatsBar = document.querySelectorAll(HIDE_SELECTOR);

        allStatsBar.forEach((statBar) => {
            const statNumbers = statBar.querySelectorAll(NUMBER_SELECTOR);
            if (statNumbers.length === 0) {
                console.log("found stats bar but number be 0, x bad boy!!!!!!!!");
            }
            statNumbers.forEach((numberSpan) => {
                numberSpan.innerHTML = '';
            });
        });
    }
    hideAllStats();

    const observeOnProfileFollower = new MutationObserver((mutation) => {
        mutation.forEach((mutation) => {
            if (mutation.addedNodes) {
                mutation.addedNodes.forEach((newNode) => {
                    if (newNode.nodeType === 1) {
                        setTimeout(hideAllStats, 0);
                        const follower_bar = document.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;
                        const tweet_views_hiding = document.querySelector(TWEET_VIEWS_SELECTOR);

                        if (follower_bar) {
                            console.log('ON profile page');
                            follower_bar.innerHTML = '';
                        }
                        if (tweet_views_hiding) {
                            console.log("on a twt, hiding views");
                            tweet_views_hiding.innerHTML = '';
                        }
                    }
                });
            }
        });
    });

    const timeline = document.querySelector('main[role="main"]');

    observeOnProfileFollower.observe(timeline, {
        childList: true,
        subtree: true
    });
}

function initHover() {
    console.log("init Hoverrrrrrrrrrr");

    const HOVER_CARD_SELECTOR = 'div[data-testid="BottomBar"]';
    const FOLLOWER_SELECTOR = 'a[href$="/verified_followers"]';

    const bottomBar = document.querySelectorAll(HOVER_CARD_SELECTOR);
    const preHoverCardElement = bottomBar[0]?.parentElement?.parentElement?.parentElement;
    const hoverParentElement = preHoverCardElement?.parentElement;

    const observeUserProfileHover = new MutationObserver((mutation) => {
        mutation.forEach((mutation) => {
            if (mutation.addedNodes) {
                mutation.addedNodes.forEach((newNode) => {
                    if (newNode.nodeType === 1 && newNode.previousElementSibling === preHoverCardElement) {
                        console.log('got hover node', newNode);
                        const follower_stats_bar = document.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;
                        if (follower_stats_bar) follower_stats_bar.innerHTML = '';
                    }
                });
            }
        });
    });


    observeUserProfileHover.observe(hoverParentElement, {
        childList: true
    });
}

async function init() {
    const result = await chrome.storage.local.get(['x-meh-mode']);
    const mode = result['x-meh-mode'] || 'off';

    console.log('mode', mode);

    if (mode === 'null') {
        console.log("zen mode activated. hiding stats");
        return 'zen';
    } else if (mode === "delulu") {
        console.log("Delulu mode activated.");
        return 'delulu';
    } else {
        console.log("first time extension");
        await chrome.storage.local.set({ 'x-meh-mode': 'null' });
        return 'zen';
    }
}

const mode = init();

let endMasterObserver = [];
const masterObserver = new MutationObserver((mutation) => {
    mutation.forEach(mutation => {
        if (mutation.addedNodes) {
            mutation.addedNodes.forEach((newNode) => {
                if (newNode.nodeType === 1) {
                    // console.log('!endMasterObserver === false', !endMasterObserver === false)
                    // console.log('newNode.matches()', newNode);
                    if (!endMasterObserver === false && newNode.querySelector('main[role="main"]')) {
                        endMasterObserver = !endMasterObserver;
                        console.log("yooooooooooooooooooooooooooooooooo");
                        initTimeline();
                    }

                    if (endMasterObserver === false && document.querySelector('div[data-testid="BottomBar"]')) {
                        endMasterObserver = !endMasterObserver;
                        initHover();
                    }
                    if (endMasterObserver === true) {
                        endMasterObserver = undefined;
                        masterObserver.disconnect();
                    }
                }
            });
        }
    });
});

masterObserver.observe(document.body, {
    childList: true,
    subtree: true
});