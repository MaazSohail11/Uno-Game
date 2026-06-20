// UNO Game Logic and UI
// =====================
// All logic runs in-browser. 2-player, same screen.

// --- Data Structures ---
let deck = [];
let discardPile = [];
let players = [[], []]; // players[0] = Player 1, players[1] = Player 2
let currentPlayer = 0; // 0 or 1
let direction = 1; // 1 for normal, -1 for reverse
let selectedCardIndex = null; // index of selected card in hand
let gameOver = false;

// --- Card Definitions ---
const COLORS = ['red', 'green', 'blue', 'yellow'];
const VALUES = ['0','1','2','3','4','5','6','7','8','9','skip','reverse','draw2'];
const SPECIALS = ['wild', 'wild4'];

// --- Game Setup Functions ---
// Create and shuffle deck
function createDeck() {
  let newDeck = [];
  // Number and action cards (except wilds)
  for (let color of COLORS) {
    // One 0 per color
    newDeck.push({ color, value: '0', type: 'number' });
    // Two of each 1-9, skip, reverse, draw2 per color
    for (let v = 1; v <= 9; v++) {
      newDeck.push({ color, value: v.toString(), type: 'number' });
      newDeck.push({ color, value: v.toString(), type: 'number' });
    }
    for (let action of ['skip', 'reverse', 'draw2']) {
      newDeck.push({ color, value: action, type: action });
      newDeck.push({ color, value: action, type: action });
    }
  }
  // 4 Wild, 4 Wild Draw Four
  for (let i = 0; i < 4; i++) {
    newDeck.push({ color: 'wild', value: 'wild', type: 'wild' });
    newDeck.push({ color: 'wild', value: 'wild4', type: 'wild4' });
  }
  return newDeck;
}

function shuffleDeck(deck) {
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

// Deal 7 cards to each player
function dealCards() {
  players[0] = [];
  players[1] = [];
  for (let i = 0; i < 7; i++) {
    players[0].push(deck.pop());
    players[1].push(deck.pop());
  }
}

// Start the game
function startGame() {
  // Reset state
  deck = createDeck();
  shuffleDeck(deck);
  dealCards();
  discardPile = [];
  // Place first non-wild card on discard pile
  let firstCard;
  do {
    firstCard = deck.pop();
    // If wild, put back and reshuffle later
    if (firstCard.type === 'wild' || firstCard.type === 'wild4') {
      deck.unshift(firstCard);
    }
  } while (firstCard.type === 'wild' || firstCard.type === 'wild4');
  discardPile.push(firstCard);
  currentPlayer = 0;
  direction = 1;
  selectedCardIndex = null;
  gameOver = false;
  render();
}

// --- Game Logic Functions ---
// Check if a card can be played
function canPlay(card, topCard) {
  if (card.type === 'wild' || card.type === 'wild4') return true;
  if (card.color === topCard.color) return true;
  if (card.value === topCard.value) return true;
  if (card.type === topCard.type && card.type !== 'number') return true;
  return false;
}

// Play a card
function playCard(index) {
  const hand = players[currentPlayer];
  const card = hand[index];
  const topCard = discardPile[discardPile.length - 1];
  if (!canPlay(card, topCard)) {
    return;
  }
  
  // Remove card from hand and add to discard pile
  hand.splice(index, 1);
  discardPile.push(card);
  
  // Handle special cards
  handleSpecial(card);
  
  // Check for win
  if (hand.length === 0) {
    gameOver = true;
    celebrateWinner();
    render();
    return;
  }
  
  // Switch turn (unless skip/reverse/draw2/wild4 handled it)
  if (!gameOver) {
    nextTurn();
    // Update AI suggestion after turn switch
    setTimeout(() => {
      if (!gameOver) {
        if (currentPlayer === 1 && aiOpponentEnabled) {
          makeAIMove();
        } else if (aiAssistantEnabled && aiAssistantPlayer === currentPlayer) {
          suggestNextMove();
        } else if (currentPlayer === 0) {
          updateAISuggestion("Your turn! Play a card or draw.");
        }
      }
    }, 500);
  }
  
  render();
}

// Draw a card
function drawCard() {
  if (deck.length === 0) {
    // Reshuffle discard pile except top card
    if (discardPile.length > 1) {
      const top = discardPile.pop();
      deck = discardPile;
      shuffleDeck(deck);
      discardPile = [top];
    } else {
      // No cards left to draw
      return;
    }
  }
  const card = deck.pop();
  players[currentPlayer].push(card);
  // Optional: If playable, allow immediate play (not auto-play)
  if (aiAssistantEnabled && aiAssistantPlayer === currentPlayer) {
    suggestNextMove();
  }
}

// Handle special cards (skip, reverse, draw2, wild, wild4)
function handleSpecial(card) {
  if (card.type === 'skip') {
    // Skip next player
    nextTurn();
  } else if (card.type === 'reverse') {
    // Reverse direction (for 2 players, acts as skip)
    direction *= -1;
    nextTurn();
  } else if (card.type === 'draw2') {
    // Next player draws 2 and skips turn
    const next = (currentPlayer + 1) % 2;
    for (let i = 0; i < 2; i++) {
      if (deck.length === 0) {
        if (discardPile.length > 1) {
          const top = discardPile.pop();
          deck = discardPile;
          shuffleDeck(deck);
          discardPile = [top];
        }
      }
      if (deck.length > 0) players[next].push(deck.pop());
    }
    nextTurn();
  } else if (card.type === 'wild' || card.type === 'wild4') {
    // Choose color based on hand
    const colorCounts = {};
    players[currentPlayer].forEach(c => {
      if (c.color !== 'wild') colorCounts[c.color] = (colorCounts[c.color] || 0) + 1;
    });
    const bestColor = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || COLORS[0];
    card.color = bestColor;
    
    if (card.type === 'wild4') {
      // Next player draws 4 and skips turn
      const next = (currentPlayer + 1) % 2;
      for (let i = 0; i < 4; i++) {
        if (deck.length === 0) {
          if (discardPile.length > 1) {
            const top = discardPile.pop();
            deck = discardPile;
            shuffleDeck(deck);
            discardPile = [top];
          }
        }
        if (deck.length > 0) players[next].push(deck.pop());
      }
      nextTurn();
    }
  }
}

// Switch turn
function nextTurn() {
  currentPlayer = (currentPlayer + 1) % 2;
  selectedCardIndex = null;
  
  // Update AI suggestion based on new turn
  if (!gameOver) {
    if (currentPlayer === 1 && aiOpponentEnabled) {
      makeAIMove();
    } else if (aiAssistantEnabled && aiAssistantPlayer === currentPlayer) {
      suggestNextMove();
    } else if (currentPlayer === 0) {
      updateAISuggestion("Your turn! Play a card or draw.");
    }
  }
}

// Check for win
function checkWin() {
  if (players[0].length === 0 || players[1].length === 0) {
    gameOver = true;
  }
}

// --- Sorting ---
// Bubble sort player's hand by color then value
function sortHand(playerIndex) {}

// --- UI Functions ---
// Render all game elements
function render() {
  renderHand(0);
  renderHand(1);
  renderDiscard();
  renderDrawDeck();
  renderTurnIndicator();
  // Disable/enable buttons based on game state
  document.getElementById('drawBtn').disabled = gameOver;
  document.getElementById('playBtn').disabled = gameOver;
  document.getElementById('sortBtn').disabled = gameOver;
}

// Render player hand
function renderHand(playerIndex) {
  const handDiv = document.getElementById('hand' + (playerIndex + 1));
  handDiv.innerHTML = '';
  players[playerIndex].forEach((card, idx) => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card ' + card.color + (currentPlayer === playerIndex && selectedCardIndex === idx ? ' selected' : '');
    cardDiv.innerHTML = getCardDisplay(card);
    
    // Make cards clickable for current player
    if (currentPlayer === playerIndex && !gameOver) {
      cardDiv.onclick = () => onCardClick(idx);
      cardDiv.style.cursor = 'pointer';
    } else {
      cardDiv.style.cursor = 'default';
    }
    handDiv.appendChild(cardDiv);
  });
}

// Helper to display card value
function getCardDisplay(card) {
  let display = '';
  if (card.type === 'wild') {
    display = 'Wild';
  } else if (card.type === 'wild4') {
    display = 'Wild +4';
  } else if (card.type === 'skip') {
    display = 'Skip';
  } else if (card.type === 'reverse') {
    display = '&#8634;';
  } else if (card.type === 'draw2') {
    display = '+2';
  } else {
    display = card.value;
  }
  return `<div class="card-symbol">${display}</div>`;
}

// Render discard pile (top card only)
function renderDiscard() {
  const discardDiv = document.getElementById('discardPile');
  if (discardPile.length === 0) {
    discardDiv.innerHTML = '';
    discardDiv.className = 'pile';
    return;
  }
  const top = discardPile[discardPile.length - 1];
  discardDiv.className = 'pile card ' + top.color;
  discardDiv.innerHTML = `
    <div class="card-value">${getCardDisplay(top)}</div>
    <div class="card-color">${top.color.toUpperCase()}</div>
  `;
  discardDiv.style.transform = 'scale(1.1)';
  discardDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
}

// Render draw deck (as card back)
function renderDrawDeck() {
  const drawDiv = document.getElementById('drawDeck');
  drawDiv.innerHTML = deck.length > 0 ? `<span style='font-size:1.5rem;'>&#127136;</span><br>${deck.length}` : '';
  drawDiv.onclick = currentPlayer === 0 && !gameOver ? onDrawClick : null;
  drawDiv.style.cursor = currentPlayer === 0 && !gameOver ? 'pointer' : 'default';
}

// Render turn indicator
function renderTurnIndicator() {
  const turnDiv = document.getElementById('turnIndicator');
  if (gameOver) {
    turnDiv.textContent = `Player ${currentPlayer + 1} wins!`;
  } else {
    turnDiv.textContent = `Player ${currentPlayer + 1}'s Turn`;
  }
}

// Show 'How to Play' modal
function showHowToPlay() {
  document.getElementById('howToPlayModal').style.display = 'block';
}
// Hide 'How to Play' modal
function hideHowToPlay() {
  document.getElementById('howToPlayModal').style.display = 'none';
}
// Modal open/close
function setupModalHandlers() {
  document.getElementById('howToPlayBtn').onclick = showHowToPlay;
  document.getElementById('closeHowToPlay').onclick = hideHowToPlay;
  window.onclick = function(event) {
    const modal = document.getElementById('howToPlayModal');
    if (event.target === modal) {
      hideHowToPlay();
    }
  };
}

// --- Event Handlers ---
// Card click (select card)
function onCardClick(index) {
  if (selectedCardIndex === index) {
    selectedCardIndex = null;
  } else {
    selectedCardIndex = index;
  }
  if (selectedCardIndex !== null) {
    updateInstruction(INSTRUCTIONS.PLAY_CARD);
  }
  render();
}

// Draw button click
function onDrawClick() {
  if (gameOver) return;
  drawCard();
  render();
}

// Play button click
function onPlayClick() {
  if (gameOver) return;
  if (selectedCardIndex === null) return;
  playCard(selectedCardIndex);
  selectedCardIndex = null;
  render();
}

// Sort button click
function onSortClick() {
  sortHand(currentPlayer);
  updateInstruction(INSTRUCTIONS.SELECT_CARD);
  render();
}

// Wire up button event listeners
function setupButtonHandlers() {
  document.getElementById('drawBtn').onclick = onDrawClick;
  document.getElementById('playBtn').onclick = onPlayClick;
  document.getElementById('sortBtn').onclick = onSortClick;
}

// --- AI Assistant/Opponent Logic ---
let aiAssistantEnabled = false;
let aiOpponentEnabled = false;
let aiAssistantPlayer = null;

function setupAIHandlers() {
  const assistantToggle = document.getElementById('aiAssistantToggle');
  const opponentToggle = document.getElementById('aiOpponentToggle');
  const playerSelect = document.getElementById('aiPlayerSelect');
  
  // Handle AI Assistant toggle
  assistantToggle.onchange = () => {
    aiAssistantEnabled = assistantToggle.checked;
    if (aiAssistantEnabled) {
      playerSelect.disabled = false;
      aiAssistantPlayer = parseInt(playerSelect.value);
      if (aiAssistantPlayer === currentPlayer) {
        suggestNextMove();
      }
      updateAISuggestion("AI Assistant enabled - Helping Player " + (aiAssistantPlayer + 1));
    } else {
      if (!aiOpponentEnabled) {
        playerSelect.disabled = true;
      }
      aiAssistantPlayer = null;
      updateAISuggestion(aiOpponentEnabled ? "AI Opponent active" : "AI features disabled");
    }
  };
  
  // Handle AI Opponent toggle
  opponentToggle.onchange = () => {
    aiOpponentEnabled = opponentToggle.checked;
    if (aiOpponentEnabled) {
      if (!aiAssistantEnabled) {
        playerSelect.disabled = true;
      }
      updateAISuggestion("AI Opponent enabled" + (aiAssistantEnabled ? " (Assistant also active)" : ""));
      if (currentPlayer === 1) {
        makeAIMove();
      }
    } else {
      if (!aiAssistantEnabled) {
        playerSelect.disabled = true;
      }
      updateAISuggestion(aiAssistantEnabled ? "AI Assistant active" : "AI features disabled");
    }
  };
  
  // Handle player selection for AI Assistant
  playerSelect.onchange = () => {
    if (aiAssistantEnabled) {
      aiAssistantPlayer = parseInt(playerSelect.value);
      if (aiAssistantPlayer === currentPlayer) {
        suggestNextMove();
      }
      updateAISuggestion("AI Assistant helping Player " + (aiAssistantPlayer + 1));
    }
  };
}

function updateAISuggestion(text) {
  document.getElementById('aiMove').textContent = text;
}

function suggestNextMove() {
  if (!aiAssistantEnabled || aiAssistantPlayer !== currentPlayer || gameOver) {
    return;
  }

  const hand = players[currentPlayer];
  const topCard = discardPile[discardPile.length - 1];
  
  // Find best move
  let bestMove = null;
  let bestScore = -1;
  
  // Check each card in hand
  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    if (canPlay(card, topCard)) {
      let score = evaluateCard(card, hand, topCard);
      if (score > bestScore) {
        bestScore = score;
        bestMove = { type: 'play', index: i, card };
      }
    }
  }
  
  // Give clear instructions based on the situation
  if (!bestMove) {
    updateAISuggestion("You have no playable cards. Click the 'Draw' button to take a new card.");
    return;
  }
  
  // Format detailed instruction
  let instruction = "Your best move is to ";
  if (bestMove.card.type === 'wild' || bestMove.card.type === 'wild4') {
    instruction += "play your " + bestMove.card.type.toUpperCase() + " card and choose ";
    // Suggest color that appears most in hand
    const colorCounts = {};
    hand.forEach(c => {
      if (c.color !== 'wild') colorCounts[c.color] = (colorCounts[c.color] || 0) + 1;
    });
    const bestColor = Object.entries(colorCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || COLORS[0];
    instruction += bestColor.toUpperCase() + " color (you have most " + bestColor + " cards)";
  } else {
    instruction += "play your " + bestMove.card.color.toUpperCase() + " " + 
      (bestMove.card.type === 'number' ? bestMove.card.value : bestMove.card.type.toUpperCase()) + 
      " card (matches the " + topCard.color.toUpperCase() + " " + 
      (topCard.type === 'number' ? topCard.value : topCard.type.toUpperCase()) + " on top)";
  }
  
  instruction += ". Click the card in your hand, then click 'Play Selected'.";
  updateAISuggestion(instruction);
}

function evaluateCard(card, hand, topCard) {
  let score = 0;
  
  // Prefer playing cards that reduce hand size
  score += 10;
  
  // Prefer playing high-value cards
  if (card.type === 'number') {
    score += parseInt(card.value);
  } else {
    // Action cards get higher scores
    switch(card.type) {
      case 'skip': score += 15; break;
      case 'reverse': score += 15; break;
      case 'draw2': score += 20; break;
      case 'wild': score += 25; break;
      case 'wild4': score += 30; break;
    }
  }
  
  // Prefer matching color over matching value
  if (card.color === topCard.color) score += 5;
  
  // Penalize wild cards if we have matching cards
  if (card.type === 'wild' || card.type === 'wild4') {
    const hasMatching = hand.some(c => 
      c !== card && (c.color === topCard.color || c.value === topCard.value)
    );
    if (hasMatching) score -= 10;
  }
  
  return score;
}

function makeAIMove() {
  if (!aiOpponentEnabled || currentPlayer !== 1 || gameOver) {
    return;
  }

  const hand = players[currentPlayer];
  const topCard = discardPile[discardPile.length - 1];
  
  // Find best move
  let bestMove = null;
  let bestScore = -1;
  
  // Check each card in hand
  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    if (canPlay(card, topCard)) {
      let score = evaluateCard(card, hand, topCard);
      if (score > bestScore) {
        bestScore = score;
        bestMove = { type: 'play', index: i, card };
      }
    }
  }
  
  // Show AI's move
  if (!bestMove) {
    updateAISuggestion("AI is drawing a card...");
    setTimeout(() => {
      drawCard();
      render();
      // Check if drawn card is playable
      const newCard = players[currentPlayer][players[currentPlayer].length - 1];
      if (canPlay(newCard, topCard)) {
        updateAISuggestion("AI drew a playable card and will play it...");
        setTimeout(() => {
          playCard(players[currentPlayer].length - 1);
          render();
          // After AI's move, update suggestion for next player
          setTimeout(() => {
            if (aiAssistantEnabled && aiAssistantPlayer === 0) {
              suggestNextMove();
            } else {
              updateAISuggestion("Your turn! Play a card or draw.");
            }
          }, 500);
        }, 1000);
      } else {
        updateAISuggestion("AI drew a card but couldn't play it. Your turn!");
        setTimeout(() => {
          nextTurn();
          render();
          // After turn switch, update suggestion for next player
          if (aiAssistantEnabled && aiAssistantPlayer === 0) {
            suggestNextMove();
          } else {
            updateAISuggestion("Your turn! Play a card or draw.");
          }
        }, 500);
      }
    }, 1000);
    return;
  }
  
  // Show what card AI will play
  let moveDescription = "AI will play ";
  if (bestMove.card.type === 'wild' || bestMove.card.type === 'wild4') {
    moveDescription += "a " + bestMove.card.type.toUpperCase() + " card";
  } else {
    moveDescription += "a " + bestMove.card.color.toUpperCase() + " " + 
      (bestMove.card.type === 'number' ? bestMove.card.value : bestMove.card.type.toUpperCase());
  }
  updateAISuggestion(moveDescription + "...");
  
  // Make the move
  setTimeout(() => {
    if (bestMove.card.type === 'wild' || bestMove.card.type === 'wild4') {
      const colorCounts = {};
      hand.forEach(c => {
        if (c.color !== 'wild') colorCounts[c.color] = (colorCounts[c.color] || 0) + 1;
      });
      const bestColor = Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])[0]?.[0] || COLORS[0];
      bestMove.card.color = bestColor;
      updateAISuggestion("AI played " + bestMove.card.type.toUpperCase() + " and chose " + bestColor.toUpperCase());
    }
    playCard(bestMove.index);
    render();
    
    // After AI's move, update suggestion for next player
    setTimeout(() => {
      if (!gameOver) {
        if (aiAssistantEnabled && aiAssistantPlayer === 0) {
          suggestNextMove();
        } else {
          updateAISuggestion("Your turn! Play a card or draw.");
        }
      }
    }, 500);
  }, 1000);
}

// Add confetti celebration function
function celebrateWinner() {
  const colors = ['#ff4e50', '#56ab2f', '#36d1c4', '#f9d423', '#fc4a1a'];
  
  const duration = 3 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    
    // Launch confetti from multiple points
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: colors
    });
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: colors
    });
    
    // Add some upward bursts
    if (Math.random() > 0.5) {
      confetti({
        ...defaults,
        particleCount: particleCount / 2,
        origin: { x: randomInRange(0.4, 0.6), y: 0.8 },
        angle: 60,
        spread: 55,
        colors: colors
      });
    }
  }, 250);

  // Add a final burst
  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 100,
      origin: { x: 0.5, y: 0.5 },
      spread: 360,
      startVelocity: 45,
      colors: colors,
      shapes: ['circle', 'square'],
      scalar: 1.2
    });
  }, duration - 500);
}

// --- Initialize ---
document.addEventListener('DOMContentLoaded', () => {
  startGame();
  setupModalHandlers();
  setupButtonHandlers();
  setupAIHandlers();
  render();
}); 