
const flashcard = document.getElementById('flashcard');
const questionText = document.getElementById('question-text');
const answerText = document.getElementById('answer-text');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const currentIndexSpan = document.getElementById('current-index');
const addCardBtn = document.getElementById('add-card-btn');
const showAnswerBtn = document.getElementById('show-answer-btn');
const hideAnswerBtn = document.getElementById('hide-answer-btn');
const editCardBtn = document.getElementById('edit-card-btn');
const deleteCardBtn = document.getElementById('delete-card-btn');


const modal = document.getElementById('card-modal');
const modalTitle = document.getElementById('modal-title');
const closeModalBtn = document.getElementById('close-modal-btn');
const saveCardBtn = document.getElementById('save-card-btn');
const questionInput = document.getElementById('question-input');
const answerInput = document.getElementById('answer-input');


let cards = [];
let currentCardIndex = 0;
let isFlipped = false;
let isEditing = false;


try {
    const storedCards = localStorage.getItem('flashcards');
    if (storedCards) {
        cards = JSON.parse(storedCards);
    }
} catch (e) {
    console.warn('LocalStorage access failed or data corrupted:', e);
    // Fallback to defaults or empty if needed, but we'll set defaults below if cards is empty
}


if (!cards || cards.length === 0) {
    cards = [
        { question: 'What is the capital of France?', answer: 'Paris' },
        { question: 'What is 2 + 2?', answer: '4' },
        { question: 'Who wrote "To Kill a Mockingbird"?', answer: 'Harper Lee' }
    ];
}


function init() {

    if (cards.length === 0) {
        showEmptyState();
    } else {
        renderCard();
        updateNavigationState();
    }


    setupEventListeners();
}

function showEmptyState() {
    questionText.textContent = "No cards available. Add one!";
    answerText.textContent = "";
    currentIndexSpan.textContent = "0 / 0";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    prevBtn.style.opacity = '0.5';
    nextBtn.style.opacity = '0.5';
}

function setupEventListeners() {

    showAnswerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        flipCard(true);
    });

    hideAnswerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        flipCard(false);
    });


    prevBtn.addEventListener('click', () => {
        if (cards.length === 0) return;
        if (currentCardIndex > 0) {
            currentCardIndex--;
            updateCardDisplay();
        }
    });

    nextBtn.addEventListener('click', () => {
        if (cards.length === 0) return;
        if (currentCardIndex < cards.length - 1) {
            currentCardIndex++;
            updateCardDisplay();
        }
    });


    addCardBtn.addEventListener('click', () => openModal());

    editCardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (cards.length === 0) return;
        openModal(true);
    });

    deleteCardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (cards.length === 0) return;
        if (confirm('Are you sure you want to delete this card?')) {
            deleteCard();
        }
    });


    closeModalBtn.addEventListener('click', closeModal);
    saveCardBtn.addEventListener('click', saveCard);


    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}



function updateCardDisplay() {

    flipCard(false);


    setTimeout(() => {
        renderCard();
        updateNavigationState();
    }, 200);
}

function renderCard() {
    if (cards.length > 0) {
        const card = cards[currentCardIndex];
        questionText.textContent = card.question;
        answerText.textContent = card.answer;
        currentIndexSpan.textContent = `${currentCardIndex + 1} / ${cards.length}`;
    } else {
        showEmptyState();
    }
}

function updateNavigationState() {
    if (cards.length > 0) {
        prevBtn.disabled = currentCardIndex === 0;
        nextBtn.disabled = currentCardIndex === cards.length - 1;

        prevBtn.style.opacity = currentCardIndex === 0 ? '0.5' : '1';
        nextBtn.style.opacity = currentCardIndex === cards.length - 1 ? '0.5' : '1';
    }
}

function flipCard(flip) {
    isFlipped = flip;
    if (isFlipped) {
        flashcard.classList.add('flipped');
    } else {
        flashcard.classList.remove('flipped');
    }
}

function openModal(edit = false) {
    isEditing = edit;
    modal.classList.add('active');

    if (edit) {
        modalTitle.textContent = 'Edit Flashcard';
        const card = cards[currentCardIndex];
        questionInput.value = card.question;
        answerInput.value = card.answer;
    } else {
        modalTitle.textContent = 'Add New Flashcard';
        questionInput.value = '';
        answerInput.value = '';
    }
}

function closeModal() {
    modal.classList.remove('active');
}

function saveCard() {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        alert('Please fill in both fields.');
        return;
    }

    if (isEditing) {
        cards[currentCardIndex] = { question, answer };
    } else {
        cards.push({ question, answer });

        currentCardIndex = cards.length - 1;
    }

    saveToLocalStorage();


    renderCard();
    updateNavigationState();

    closeModal();
}

function deleteCard() {
    cards.splice(currentCardIndex, 1);


    if (currentCardIndex >= cards.length && currentCardIndex > 0) {
        currentCardIndex--;
    }

    saveToLocalStorage();
    renderCard();
    updateNavigationState();
}

function saveToLocalStorage() {
    try {
        localStorage.setItem('flashcards', JSON.stringify(cards));
    } catch (e) {
        console.warn('LocalStorage save failed:', e);
    }
}


document.addEventListener('DOMContentLoaded', init);
