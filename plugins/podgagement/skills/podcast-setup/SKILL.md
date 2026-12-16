---
name: podcast-setup
description: Connect Podgagement, add podcasts, and check that each show is set up to collect ratings, reviews, rankings, and download stats. Use when the user is new to Podgagement, asks what it can do here, has trouble connecting, or wants to add a podcast.
---

# Set up Podgagement

Help the user get from "just installed" to a first useful answer. Do one step at a time, and skip any step that's already done.

## 1. Connect

Call `get_me`. If it works, go to step 2.

If the Podgagement tools are missing or ask for a login:

- The app should open a Podgagement login page. The user logs in, chooses which podcasts to share, and chooses whether this app may only read or also make changes. Read only is the safe choice, and they can reconnect later to change it.
- The server address, for apps that ask for one, is `https://mcp.podgagement.com`.
- They need a Podgagement account. If they don't have one, they can sign up at https://podgagement.com.
- Never ask for a password or an API key in the chat. If an app can't log in and needs an API key, tell the user to make one at https://app.podgagement.com/account/api and paste it into that app's own settings.

## 2. See what's there

Use `list_podcasts`. Tell the user which podcasts you can see and their role on each. Someone with the `observer` role can look but not change anything.

If an expected podcast is missing, it may not have been shared with this app when they connected. Reconnecting lets them choose again.

## 3. Add a podcast

Only if the user wants to. This needs a connection that covers all their podcasts and can make changes. Otherwise, send them to https://app.podgagement.com to add it there.

1. Find it with `search_apple_podcasts(query)`. Show the title and artist of the best matches, and skip any that are `alreadyAdded`.
2. Confirm the exact show. Each one counts toward the number of podcasts in their plan.
3. Add it with `add_podcasts(podcasts)`, using its `appleId`.
4. Explain that a new podcast is `pending` for a few minutes while Podgagement collects its first ratings and reviews.

## 4. Check the basics

For the podcast they care about most, check these and mention only what needs attention:

- `get_podcast_platforms(podcastId)`: are Spotify, Goodpods, and Podchaser linked? Missing links mean missing ratings and reviews. Offer `auto_detect_platform_ids(podcastId)`, which looks them up and saves what it finds.
- `get_apple_listings(podcastId)`: if Apple has duplicate listings, the main one should usually be the one with the most ratings.
- `get_stats_connections(podcastId)`: is there a source of download stats? OP3 is free. Hosts that need an API token are connected in Podgagement itself at https://app.podgagement.com, so never ask for a token in the chat.
- `get_notification_settings(podcastId)`: do they get emails about new reviews?

Ask before changing anything.

## 5. Finish with something useful

Offer one or two of these, based on what their account has:

- "How's my podcast doing this month?"
- "What are listeners saying in my latest reviews?"
- "Which charts am I in, and where am I climbing?"
- "Where does my show appear in podcast searches?"
- "Give me a link that asks listeners for a review."
