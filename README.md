# 🧬 Dual Molecular Viewer

A web-based application for comparing and analyzing two molecular structures side by side with interactive 3D visualization and atom selection capabilities.

## ✨ Features

- **Dual 3D Viewers**: Compare two molecular structures simultaneously
- **Multiple File Formats**: Support for MOL, MOL2, and PDB files
- **Automatic Atom Labeling**: All atoms are automatically labeled with their symbols and numbers upon file upload
- **Interactive Atom Selection**: Click atoms directly in the 3D view to select/deselect them
- **Multiple Visualization Styles**: Stick, Line, Sphere, and Cartoon representations
- **Target Management**: Track and export selected atoms from both molecules
- **Real-time Feedback**: Visual highlights and status messages for user actions

## 🚀 Getting Started

### Prerequisites

- Modern web browser with WebGL support
- JavaScript enabled
- Internet connection (for loading 3Dmol.js library)

### Installation

1. Clone or download this repository
2. Open `index.html` in your web browser
3. No additional installation required!

## 📖 How to Use

### 1. Loading Molecules

1. **Upload First Molecule**: Click the "📁 Load File" button under "Molecule A"
2. **Upload Second Molecule**: Click the "📁 Load File" button under "Molecule B"
3. **Supported Formats**: `.mol`, `.mol2`, `.pdb`, `.txt`

### 2. Viewing Options

**Visualization Styles:**
- **Stick**: Default ball-and-stick representation
- **Line**: Wireframe representation
- **Sphere**: Space-filling model
- **Cartoon**: Protein secondary structure (PDB files only)

**Controls:**
- **Recenter**: Reset the view to center the molecule
- **Labels**: Toggle atom labels on/off

### 3. Atom Selection

#### Automatic Labeling
- Upon successful file upload, **all atoms are automatically labeled** with their element symbol and number (e.g., C1, O2, N3)
- This allows you to easily identify which atoms you want to select

#### Interactive Selection
1. **Select Atoms**: Click directly on any atom in the 3D view
   - Selected atoms will be highlighted with colored spheres
   - A checkmark label (✓C1) appears above selected atoms
   - Molecule A selections appear in **blue**
   - Molecule B selections appear in **red**

2. **Deselect Atoms**: Click on a selected atom again to deselect it

3. **View Selected Atoms**: Check the right panel to see lists of selected atoms for each molecule

### 4. Managing Selections

**Right Panel Features:**
- **Molecules Overview**: Shows loaded file information and atom counts
- **Selection Lists**: Displays all selected atoms with coordinates
- **Clear Functions**: Remove all selections from individual molecules
- **Export**: Save selected atoms to a text file
- **Compare**: Analyze differences between the two molecules

### 5. Export and Analysis

1. **Export Selected Targets**: 
   - Click the "📄 Export Selected Targets" button
   - Downloads a formatted text file with all selected atoms from both molecules

2. **Compare Molecules**:
   - Click the "⚖️ Compare Molecules" button
   - Shows a summary comparison of the loaded molecules

## 🎯 Tips for Effective Use

1. **Start with Labels**: After uploading, all atoms are automatically labeled to help you identify targets
2. **Use Toggle**: Click the "Labels" button to hide/show atom labels for cleaner viewing
3. **Different Styles**: Try different visualization styles to better understand molecular structure
4. **Systematic Selection**: Use the atom labels to systematically select specific atoms
5. **Regular Export**: Export your selections regularly to save your work

## 📁 File Format Support

### MOL2 Format
- Complete molecular description with atoms, bonds, and properties
- Preferred format for small molecules and ligands

### PDB Format
- Standard format for protein structures
- Supports cartoon visualization style
- Includes residue and chain information

### MOL Format
- Basic molecular structure format
- Compatible with most chemistry software

## 🔧 Technical Requirements

- **Browser Compatibility**: Chrome, Firefox, Safari, Edge (latest versions)
- **WebGL Support**: Required for 3D visualization
- **Memory**: Recommended 4GB+ RAM for large molecular structures
- **Network**: Internet connection required for initial library loading

## ⚠️ Limitations

- Maximum file size: 50MB per molecule
- Performance may decrease with very large molecules (>10,000 atoms)
- Cartoon style only available for PDB format files
- Internet connection required for first-time use

## 🐛 Troubleshooting

### Common Issues

**"3Dmol library failed to load"**
- Check your internet connection
- Try refreshing the page
- Ensure firewall isn't blocking external resources

**"Invalid molecular file format"**
- Verify your file is in supported format (.mol, .mol2, .pdb)
- Check that the file isn't corrupted
- Ensure file size is under 50MB

**"No 3D structure visible"**
- Ensure WebGL is enabled in your browser
- Try a different browser
- Check browser console for error messages

**"Atoms not clickable"**
- Wait for the molecule to fully load
- Ensure the file was processed successfully
- Try recentering the view

### Browser Console

For advanced troubleshooting, open browser developer tools (F12) and check the Console tab for detailed error messages.

## 🔄 Version History

- **v1.0**: Initial release with dual viewer support
- **v1.1**: Added automatic atom labeling feature
- **v1.2**: Improved selection logic and user experience

## 🤝 Contributing

This is an educational/research tool. Feel free to fork and modify for your needs.

## 📜 License

This project is open source and available under standard academic use terms.

## 🙏 Acknowledgments

- Built with [3Dmol.js](https://3dmol.csb.pitt.edu/) for molecular visualization
- Powered by WebGL for high-performance 3D rendering
- Designed for molecular biology and chemistry research

---

**Need Help?** If you encounter any issues or have questions, please check the troubleshooting section above or consult the browser console for detailed error messages.