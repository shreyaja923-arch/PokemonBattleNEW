const API = 'https://pokeapi.co/api/v2/pokemon/';
const MAX_ID = 898;

let leftData = null;
let rightData = null;
let selected = null;
let selectedStat = 'attack';
let wins = 0, losses = 0, ties = 0;

const leftCard = document.getElementById('leftCard');
const rightCard = document.getElementById('rightCard');
const btn = document.getElementById('newBattle');
const resetBtn = document.getElementById('reset');
const messageEl = document.getElementById('battleMessage');
const statButtons = document.querySelectorAll('#statSelection button');

function randomId() {
  return Math.floor(Math.random() * MAX_ID) + 1;
}

async function fetchPokemon(id) {
  try {
    const res = await fetch(API + id);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const p = await res.json();

    const img = p?.sprites?.other?.['official-artwork']?.front_default
                ?? p?.sprites?.front_default
                ?? p?.sprites?.front_shiny
                ?? '';
    const getStat = (name) => p?.stats?.find(s => s?.stat?.name === name)?.base_stat ?? 0;
    const abilities = p?.abilities?.map(a => a.ability.name).join(', ') ?? '';
    const types = p?.types?.map(t => t.type.name) ?? [];

    return {
      id: p.id,
      name: p.name,
      image: img,
      attack: getStat('attack'),
      defense: getStat('defense'),
      speed: getStat('speed'),
      abilities,
      types,
      height: p.height,
      weight: p.weight,
      baseExp: p.base_experience
    };
  } catch {
    return { id, name: 'unknown', image: '', attack: 0, defense: 0, speed: 0, abilities: '', types: [], height: 0, weight: 0, baseExp: 0 };
  }
}

function renderCard(cardEl, p) {
  cardEl.querySelector('.name').textContent = p.name;
  const imgEl = cardEl.querySelector('.pic');
  imgEl.src = p.image;
  imgEl.style.display = p.image ? 'block' : 'none';

  cardEl.querySelector('.abilities').textContent = p.abilities;

  const typesEl = cardEl.querySelector('.types');
  typesEl.innerHTML = '';
  p.types.forEach(type => {
    const span = document.createElement('span');
    span.textContent = type;
    span.classList.add('type-badge');
    span.style.backgroundColor = typeColor(type);
    typesEl.appendChild(span);
  });

  ['attack', 'defense', 'speed'].forEach(stat => {
    const fill = cardEl.querySelector(`.bar-fill[data-bar="${stat}"]`);
    fill.style.width = p[stat] + '%';
  });

  // hover info
  const hover = cardEl.querySelector('.hover-info');
  hover.innerHTML = `<strong>Height:</strong> ${p.height} | <strong>Weight:</strong> ${p.weight}<br><strong>Base Exp:</strong> ${p.baseExp}`;
}

function typeColor(type) {
  const colors = {
    fire: '#F08030', water: '#6890F0', grass: '#78C850', electric: '#F8D030',
    ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0', ground: '#E0C068',
    flying: '#A890F0', psychic: '#F85888', bug: '#A8B820', rock: '#B8A038',
    ghost: '#705898', dragon: '#7038F8', dark: '#705848', steel: '#B8B8D0',
    fairy: '#EE99AC', normal: '#A8A878'
  };
  return colors[type] ?? '#777';
}

async function newBattle() {
  if (!leftCard || !rightCard || !btn) return;

  selected = null;
  leftCard.className = 'card';
  rightCard.className = 'card';
  messageEl.textContent = '';

  leftCard.querySelector('.name').textContent = 'Loading…';
  rightCard.querySelector('.name').textContent = 'Loading…';

  let id1 = randomId();
  let id2 = randomId();
  while(id2===id1) id2=randomId();

  btn.disabled = true;
  [leftData, rightData] = await Promise.all([fetchPokemon(id1), fetchPokemon(id2)]);
  renderCard(leftCard, leftData);
  renderCard(rightCard, rightData);
  btn.disabled = false;
}

function selectPokemon(side) {
  if (!leftData || !rightData) return;
  selected = side;

  leftCard.classList.remove('win','lose','tie','selected');
  rightCard.classList.remove('win','lose','tie','selected');
  if(side==='left') leftCard.classList.add('selected');
  else rightCard.classList.add('selected');

  const leftValue = leftData[selectedStat];
  const rightValue = rightData[selectedStat];

  if(leftValue > rightValue){
    leftCard.classList.add('win');
    rightCard.classList.add('lose');
    messageEl.textContent = side=== 'left' ? 'You won!' : 'You lost!';
    side==='left' ? wins++ : losses++;
  } else if(rightValue>leftValue){
    rightCard.classList.add('win');
    leftCard.classList.add('lose');
    messageEl.textContent = side=== 'right' ? 'You won!' : 'You lost!';
    side==='right' ? wins++ : losses++;
  } else {
    leftCard.classList.add('tie');
    rightCard.classList.add('tie');
    messageEl.textContent = "It's a tie!";
    ties++;
  }

  document.getElementById('wins').textContent = wins;
  document.getElementById('losses').textContent = losses;
  document.getElementById('ties').textContent = ties;
}

// Reset scoreboard
function resetScore() {
  wins = 0; losses = 0; ties = 0;
  document.getElementById('wins').textContent = wins;
  document.getElementById('losses').textContent = losses;
  document.getElementById('ties').textContent = ties;
  messageEl.textContent = '';
  leftCard.className = 'card';
  rightCard.className = 'card';
  selected = null;
}

statButtons.forEach(btn => {
  btn.addEventListener('click', ()=>{
    selectedStat = btn.getAttribute('data-stat');
    statButtons.forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
  });
});

btn.addEventListener('click', newBattle);
resetBtn.addEventListener('click', resetScore);
leftCard.addEventListener('click', ()=>selectPokemon('left'));
rightCard.addEventListener('click', ()=>selectPokemon('right'));

// initial battle
newBattle();
