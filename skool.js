'use strict';
// Enter the new paid course URL only after its Buy Now settings are verified.
const classroom = 'https://www.skool.com/the-scumbags-undercover-agent-1921/classroom';
const paidCourse = '';
const published = /^https:\/\/www\.skool\.com\/the-scumbags-undercover-agent-1921\/classroom\/[a-zA-Z0-9_-]+(?:\?[^#]*)?$/.test(paidCourse) && !paidCourse.includes('/8892e026');
const skoolLink = published ? paidCourse : classroom;
