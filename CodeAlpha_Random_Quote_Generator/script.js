const quotes = [
    {
        text: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
    },
    {
        text: "Life is what happens when you're busy making other plans.",
        author: "John Lennon"
    },
    {
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt"
    },
    {
        text: "It does not matter how slowly you go as long as you do not stop.",
        author: "Confucius"
    },
    {
        text: "In the end, it's not the years in your life that count. It's the life in your years.",
        author: "Abraham Lincoln"
    },
    {
        text: "Purpose is not a destination. It is a direction.",
        author: "Unknown"
    },
    {
        text: "The best time to plant a tree was 20 years ago. The second best time is now.",
        author: "Chinese Proverb"
    },
    {
        text: "Everything you've ever wanted is on the other side of fear.",
        author: "George Addair"
    },
    {
        text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill"
    },
    {
        text: "I have not failed. I've just found 10,000 ways that won't work.",
        author: "Thomas A. Edison"
    },
    {
        text: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt"
    },
    {
        text: "Your time is limited, so don't waste it living someone else's life.",
        author: "Steve Jobs"
    },
    {
        text: "We become what we think about.",
        author: "Earl Nightingale"
    },
    {
        text: "Winning isn't everything, but wanting to win is.",
        author: "Vince Lombardi"
    },
    {
        text: "Whatever you can do, or dream you can, begin it. Boldness has genius, power and magic in it.",
        author: "Johann Wolfgang von Goethe"
    },
    {
        text: "Two roads diverged in a wood, and I—I took the one less traveled by, And that has made all the difference.",
        author: "Robert Frost"
    },
    {
        text: "I would rather die of passion than of boredom.",
        author: "Vincent van Gogh"
    },
    {
        text: "Change your thoughts and you change your world.",
        author: "Norman Vincent Peale"
    },
    {
        text: "What we achieve inwardly will change outer reality.",
        author: "Plutarch"
    },
    {
        text: "Dream big and dare to fail.",
        author: "Norman Vaughan"
    },
    {
        text: "Act as if what you do makes a difference. It does.",
        author: "William James"
    },
    {
        text: "Limit your 'always' and your 'nevers'.",
        author: "Amy Poehler"
    },
    {
        text: "Never bend your head. Always hold it high. Look the world straight in the eye.",
        author: "Helen Keller"
    },
    {
        text: "What you get by achieving your goals is not as important as what you become by achieving your goals.",
        author: "Zig Ziglar"
    },
    {
        text: "It is never too late to be what you might have been.",
        author: "George Eliot"
    }
];

const colors = [
    '#6C5CE7',
    '#00B894',
    '#0984E3',
    '#E17055',
    '#D63031',
    '#636E72',
    '#e84393',
    '#fdcb6e'
];


const quoteText = document.getElementById('quote-text');
const authorName = document.getElementById('author-name');
const newQuoteBtn = document.getElementById('new-quote-btn');
const copyBtn = document.getElementById('copy-btn');
const tweetBtn = document.getElementById('tweet-btn');
const body = document.body;
const quoteIcon = document.querySelector('.quote-icon');
const line = document.querySelector('.line');

let currentQuote = null;

function getRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
}

function getRandomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
}

function updateUI() {

    let quote = getRandomQuote();

    while (currentQuote && quote.text === currentQuote.text) {
        quote = getRandomQuote();
    }
    currentQuote = quote;

    const accentColor = getRandomColor();

    quoteText.style.opacity = 0;
    authorName.style.opacity = 0;

    setTimeout(() => {
        quoteText.textContent = `"${quote.text}"`;
        authorName.textContent = quote.author;

        body.style.backgroundColor = accentColor + '22';
        body.style.color = '#2D3436';

        document.documentElement.style.setProperty('--accent', accentColor);
        newQuoteBtn.style.backgroundColor = accentColor;

        quoteIcon.style.color = accentColor;
        line.style.backgroundColor = accentColor;

        quoteText.style.opacity = 1;
        authorName.style.opacity = 1;

        quoteText.classList.remove('fade-in');
        void quoteText.offsetWidth;
        quoteText.classList.add('fade-in');

    }, 300);
}

function copyToClipboard() {
    if (!currentQuote) return;
    const textToCopy = `"${currentQuote.text}" - ${currentQuote.author}`;

    navigator.clipboard.writeText(textToCopy).then(() => {
        const originalIcon = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
        setTimeout(() => {
            copyBtn.innerHTML = originalIcon;
        }, 1500);
    });
}

function tweetQuote() {
    if (!currentQuote) return;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent('"' + currentQuote.text + '" — ' + currentQuote.author)}`;
    window.open(twitterUrl, '_blank');
}


newQuoteBtn.addEventListener('click', updateUI);
copyBtn.addEventListener('click', copyToClipboard);
tweetBtn.addEventListener('click', tweetQuote);


document.addEventListener('DOMContentLoaded', () => {
    quoteText.style.transition = "opacity 0.3s ease";
    authorName.style.transition = "opacity 0.3s ease";
    updateUI();
});
