/* The paper gallery's hero and Resources section use the same list. A null URL is a
   non-interactive “Coming soon” label. */
window.GAMMASCAPE_SITE = {
  title: 'γ-Scape',
  subtitle: 'An Agent-Centric World for Mobile Embodied Intelligence',
  resources: [
    { key: 'paper', label: 'Paper', url: 'https://arxiv.org/abs/2611.27306', action: 'Read on arXiv', featured: true },
    { key: 'code', label: 'Code', url: null, action: 'View code', featured: true },
    { key: 'data', label: 'Task Dataset', url: null, action: 'Explore dataset', featured: true },
    { key: 'docs', label: 'Documentation', url: null, action: 'Read documentation' }
  ],
  taxonomy: [
    { group: 'Delivery', families: ['Point delivery', 'Multi-source collection', 'Multi-destination distribution', 'Object exchange'] },
    { group: 'Organization', families: ['Spatial arrangement', 'Object sorting', 'Stable stacking', 'Container packing', 'Clear and place'] },
    { group: 'Storage & access', families: ['Fixture configuration', 'Storage retrieval', 'Storage deposit', 'Storage transfer'] },
    { group: 'Preparation & restoration', families: ['Route clearance', 'Clear route and deliver', 'Operation-space preparation', 'Environment restoration'] },
    { group: 'Carrying & coordination', families: ['Dual-object transport', 'Cooperative large transport', 'Handover and continue', 'Operate while carrying', 'Resource-constrained sequence'] }
  ],
  tasks: [
    { id: 'storage', family: 'Storage & access', label: 'Bottle transfer', title: 'From drawer to microwave',
      clip: { file: 'drawer-to-microwave', title: 'From drawer to microwave', steps: [1919,4621,9658,11856] },
      goal: 'Retrieve a bottle from a drawer and place it inside a microwave.',
      scene: 'Chingmu', embodiment: 'R1 Pro',
      mediaLabel: 'Task illustration', views: [
        { image: '3dgs-operation-4.png', alt: 'R1 Pro reaches into the open microwave on a shop counter.' }
      ], stages: ['Open the microwave', 'Open the drawer', 'Extract the bottle', 'Place the bottle in the microwave'] },
    { id: 'collection', family: 'Delivery', label: 'Mug & book', title: 'Collect a mug and a book',
      clip: { file: 'mug-and-book', title: 'Deliver the mug and the book', steps: [616,3156,6652,12602] },
      goal: 'Bring the dining-table mug and the green book to the bedroom desk.',
      scene: 'VLNVerse', embodiment: 'R1 Pro',
      mediaLabel: 'Task illustration', views: [
        { image: 'vlnverse-operation-4.png', alt: 'R1 Pro reaches for the green book on a desk.' },
        { image: 'figure1_continue_cup.png', alt: 'R1 Pro stands beside the dining table during the mug collection.' }
      ], stages: ['Pick up the mug', 'Place it on the bedroom desk', 'Return for the book', 'Deliver the book to the same desk'] },
    { id: 'packing', family: 'Organization', label: 'Locker packing', title: 'Pack the living-room locker',
      clip: { file: 'locker-packing', title: 'Pack both objects in the locker', steps: [1404,5906,10591,14096] },
      goal: 'Carry a mug and a bar of soap from a bedroom desk to a living-room locker.',
      scene: 'VLNVerse', embodiment: 'R1 Pro',
      mediaLabel: 'Agent-guided collection', views: [
        { image: 'figure3_packing_source.png', alt: 'R1 Pro at the bedroom desk with the mug and soap.' },
        { image: 'figure3_packing_mug_placed.png', alt: 'R1 Pro at the locker after placing the mug.' },
        { image: 'figure3_packing_complete.png', alt: 'R1 Pro at the locker after depositing both objects.' }
      ], stages: ['Pick up the mug', 'Place it in the locker', 'Return for the bar of soap', 'Place the soap and withdraw'] },
    { id: 'clear', family: 'Organization', label: 'Clear & place', title: 'Clear space for a mug',
      clip: { file: 'clear-and-place', title: 'Clear the workspace and place the mug', steps: [1641,8482,10592,12436] },
      goal: 'Move the board to its staging region, then place the mug in the cleared region.',
      scene: 'Chingmu', embodiment: 'R1 Pro',
      mediaLabel: 'Agent-guided collection', views: [
        { image: 'figure3_clear_reseat.png', alt: 'R1 Pro adjusts its grip on the board at the counter.' },
        { image: 'figure3_clear_complete.png', alt: 'R1 Pro at the work surface after placing the mug.' }
      ], stages: ['Grasp the board', 'Set the board aside', 'Pick up the mug', 'Place it in the cleared space'] },
    { id: 'cabinet', family: 'Preparation & restoration', label: 'Cabinet access', title: 'Clear the cabinet door',
      clip: { file: 'clear-the-cabinet', title: 'Clear the cabinet door', steps: [0,503,3787,5519] },
      goal: 'Move the green zucchini out of the lower cabinet door’s path, then pull the door open.',
      scene: 'InteriorGS', embodiment: 'R1 Pro',
      mediaLabel: 'Collection trial', views: [
        { image: 'task-runs/cabinet-before.jpg', alt: 'R1 Pro approaches the zucchini in front of the lower cabinet.' },
        { image: 'task-runs/cabinet-cleared.jpg', alt: 'The zucchini rests out of the path of the cabinet door.' },
        { image: 'task-runs/cabinet-open.jpg', alt: 'The robot withdraws its hand from the partly open cabinet door.' }
      ], stages: ['Approach the cabinet', 'Move the zucchini aside', 'Reach the lower door handle', 'Pull the door open and withdraw'] }
  ]
};
