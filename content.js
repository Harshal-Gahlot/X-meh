console.log("content.js runnin'");

async function main() {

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

    const mode = await init();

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
                            const follower_bar = newNode.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;
                            const tweet_views_hiding = newNode.querySelector(TWEET_VIEWS_SELECTOR);

                            if (follower_bar) {
                                console.log("follower bar in profile follower observer");
                                follower_bar.innerHTML = '';
                            }
                            if (tweet_views_hiding?.parentElement?.nextElementSibling?.firstElementChild?.innerHTML === "Views") {
                                tweet_views_hiding.parentElement.parentElement.innerHTML = '';
                            }
                        }
                    });
                }
            });
        });

        const timeline = document.querySelector('main[role="main"]').parentElement.parentElement;

        observeOnProfileFollower.observe(timeline, {
            childList: true,
            subtree: true
        });
    }

    const FOLLOWER_SELECTOR = 'a[href$="/verified_followers"]';

    function nukeFollowerBar(newNode) {
        console.log('got hover node', newNode);

        const follower_stats_bar = document.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;

        if (follower_stats_bar) {
            console.log("found follower bar ");
            follower_stats_bar.innerHTML = '';
        } else {
            console.log("COULDN'T find follower bar, observing newNode");

            const hoverCardObserver = new MutationObserver(() => {
                const follower_stats_bar = document.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;
                if (follower_stats_bar) {
                    console.log("found the follower bar after OBSERVING.");
                    follower_stats_bar.innerHTML = '';
                    hoverCardObserver.disconnect;
                }
            });

            hoverCardObserver.observe(newNode, {
                childList: true,
                subtree: true
            });
        }
    }

    function initHover() {
        console.log("init Hoverrrrrrrrrrr");

        const HOVER_CARD_SELECTOR = 'div[data-testid="BottomBar"]';
        const bottomBar = document.querySelectorAll(HOVER_CARD_SELECTOR);

        console.log("found bottom bar", bottomBar.length);

        const preHoverCardElement = bottomBar[0]?.parentElement?.parentElement?.parentElement;
        const hoverParentElement = preHoverCardElement?.parentElement;

        console.log('preHoverCardElement:', preHoverCardElement); // Add this
        console.log('hoverParentElement:', hoverParentElement); // Add this
        console.log('hoverParentElement children:', hoverParentElement?.children.length); // Add this

        const observeUserProfileHover = new MutationObserver((mutation) => {
            mutation.forEach((mutation) => {
                if (mutation.addedNodes) {
                    mutation.addedNodes.forEach((newNode) => {
                        if (newNode.nodeType === 1 && newNode.previousElementSibling === preHoverCardElement) {
                            nukeFollowerBar(newNode);
                        }
                    });
                }
            });
        });


        observeUserProfileHover.observe(hoverParentElement, {
            childList: true
        });
    }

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

                            const follower_stats_bar = document.querySelector(FOLLOWER_SELECTOR)?.parentElement?.parentElement;
                            if (follower_stats_bar) follower_stats_bar.innerHTML = '';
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
}

main();