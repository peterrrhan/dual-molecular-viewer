// js/file-handlers.js - 文件处理相关功能

// 加载分子文件
function loadMoleculeFile(viewerIndex, file) {
    try {
        // 显示加载状态
        showLoadingState(viewerIndex, true);
        
        var reader = new FileReader();
        reader.onload = function(e) {
            try {
                var content = e.target.result;
                var format = detectFileFormat(content);
                
                // 验证文件内容
                if (!validateMoleculeFile(content, format)) {
                    throw new Error('Invalid molecular file format or corrupted data');
                }
                
                // 确保查看器存在且清除之前的内容
                if (!viewers[viewerIndex]) {
                    throw new Error('3D viewer not initialized');
                }
                
                viewers[viewerIndex].clear();
                selectedTargets[viewerIndex].clear();
                
                // 根据格式加载模型
                var model;
                try {
                    console.log('Loading model with format:', format);
                    
                    if (format === 'mol2') {
                        model = viewers[viewerIndex].addModel(content, 'mol2');
                    } else if (format === 'pdb') {
                        model = viewers[viewerIndex].addModel(content, 'pdb');
                    } else {
                        model = viewers[viewerIndex].addModel(content, 'mol');
                    }
                    
                    if (!model) {
                        throw new Error('Failed to create molecular model - model is null');
                    }
                    
                    console.log('Model loaded successfully:', model);
                } catch (modelError) {
                    console.error('Model creation error:', modelError);
                    throw new Error('Invalid molecular file format or corrupted data: ' + modelError.message);
                }
                
                // 设置默认样式
                viewers[viewerIndex].setStyle({}, {stick: {}});
                
                // 映射原子属性（如果需要）
                try {
                    if (typeof $3Dmol.applyPartialCharges !== 'undefined') {
                        viewers[viewerIndex].mapAtomProperties($3Dmol.applyPartialCharges);
                    }
                } catch (e) {
                    console.warn('Could not apply partial charges:', e);
                }
                
                // 确保查看器有正确的尺寸并渲染
                var container = $('#viewer-container-' + viewerIndex);
                var containerWidth = container.width();
                var containerHeight = container.height();
                console.log('File load - Container ' + viewerIndex + ' size:', containerWidth + 'x' + containerHeight);
                
                viewers[viewerIndex].resize();
                viewers[viewerIndex].zoomTo();
                viewers[viewerIndex].render();
                
                // 自动显示所有原子标号
                setTimeout(function() {
                    showAllAtomLabels(viewerIndex, model);
                }, 200);
                
                // 验证渲染是否成功，如果失败则重试
                setTimeout(function() {
                    var canvas = $('#viewer-container-' + viewerIndex).find('canvas');
                    if (canvas.length > 0) {
                        console.log('✅ Canvas found for viewer ' + viewerIndex + ', size: ' + canvas.width() + 'x' + canvas.height());
                    } else {
                        console.warn('❌ No canvas found for viewer ' + viewerIndex + ', attempting recovery...');
                        // 尝试恢复：强制重新渲染
                        viewers[viewerIndex].resize();
                        viewers[viewerIndex].render();
                        
                        // 再次检查
                        setTimeout(function() {
                            var canvas2 = $('#viewer-container-' + viewerIndex).find('canvas');
                            if (canvas2.length > 0) {
                                console.log('✅ Canvas recovery successful for viewer ' + viewerIndex);
                            } else {
                                console.error('❌ Canvas recovery failed for viewer ' + viewerIndex);
                            }
                        }, 200);
                    }
                }, 300);
                
                // 初始化原子点击功能
                initializeAtomClickSelection(viewerIndex, model);
                
                console.log('Viewer ' + viewerIndex + ' rendered successfully');
                
                // 更新UI状态
                updateFileLoadedState(viewerIndex, file, format, model);
                
                // 存储分子数据
                moleculeData[viewerIndex] = {
                    name: file.name,
                    format: format,
                    content: content,
                    model: model,
                    loadTime: new Date()
                };
                
                // 更新分子信息
                updateMoleculeInfo(viewerIndex);
                
                // 激活控制按钮
                $('.control-btn[data-viewer="' + viewerIndex + '"]').prop('disabled', false);
                
                // 默认激活Stick样式按钮
                $('.control-btn[data-viewer="' + viewerIndex + '"][data-style="stick"]').addClass('active');
                
                updateButtons();
                
                showStatus('Successfully loaded ' + format.toUpperCase() + ' file: ' + file.name, 'success');
                console.log('Molecule ' + viewerIndex + ' loaded successfully:', file.name);
                
            } catch (error) {
                console.error('Error processing file:', error);
                showFileError(viewerIndex, error.message);
                showStatus('Error loading file: ' + error.message, 'error');
            } finally {
                showLoadingState(viewerIndex, false);
            }
        };
        
        reader.onerror = function() {
            console.error('File reading error');
            showFileError(viewerIndex, 'Error reading file');
            showStatus('Error reading file', 'error');
            showLoadingState(viewerIndex, false);
        };
        
        reader.readAsText(file);
        
    } catch (error) {
        console.error('Error in loadMoleculeFile:', error);
        showFileError(viewerIndex, error.message);
        showStatus('Error loading file: ' + error.message, 'error');
        showLoadingState(viewerIndex, false);
    }
}

// 检测文件格式
function detectFileFormat(content) {
    try {
        if (!content || content.length === 0) {
            throw new Error('Empty file content');
        }
        
        // 检测MOL2格式
        if (content.includes('@<TRIPOS>MOLECULE')) {
            return 'mol2';
        }
        
        // 检测PDB格式
        if (content.includes('ATOM') || content.includes('HETATM')) {
            return 'pdb';
        }
        
        // 检测SDF/MOL格式
        var lines = content.split('\n');
        if (lines.length >= 4) {
            var countsLine = lines[3];
            if (countsLine && countsLine.length >= 6) {
                var atomCount = parseInt(countsLine.substr(0, 3));
                var bondCount = parseInt(countsLine.substr(3, 3));
                if (!isNaN(atomCount) && !isNaN(bondCount) && atomCount >= 0 && bondCount >= 0) {
                    return 'mol';
                }
            }
        }
        
        // 默认返回mol格式
        console.warn('Unknown file format, defaulting to MOL');
        return 'mol';
        
    } catch (error) {
        console.error('Error detecting file format:', error);
        return 'mol';
    }
}

// 验证分子文件
function validateMoleculeFile(content, format) {
    try {
        if (!content || content.trim().length === 0) {
            return false;
        }
        
        var lines = content.split('\n');
        if (lines.length < 3) {
            return false;
        }
        
        switch (format) {
            case 'mol2':
                return content.includes('@<TRIPOS>MOLECULE') && content.includes('@<TRIPOS>ATOM');
                
            case 'pdb':
                return content.includes('ATOM') || content.includes('HETATM');
                
            case 'mol':
                if (lines.length < 4) return false;
                var countsLine = lines[3];
                if (!countsLine || countsLine.length < 6) return false;
                var atomCount = parseInt(countsLine.substr(0, 3));
                return !isNaN(atomCount) && atomCount >= 0;
                
            default:
                return true;
        }
    } catch (error) {
        console.error('Error validating file:', error);
        return false;
    }
}

// 显示加载状态
function showLoadingState(viewerIndex, isLoading) {
    var $display = $('#mol-display-' + viewerIndex);
    var $uploadBtn = $('#upload-btn-' + viewerIndex);
    
    if (isLoading) {
        // 如果已经有3Dmol容器，只添加覆盖层，不替换整个内容
        var $container = $('#viewer-container-' + viewerIndex);
        if ($container.length > 0) {
            // 已有3Dmol容器，只添加加载覆盖层
            $container.append(
                '<div class="loading-overlay" style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(255, 255, 255, 0.9); display: flex; justify-content: center; align-items: center; z-index: 10;">' +
                    '<div>' +
                        '<div class="loading-spinner"></div>' +
                        '<p style="margin-top: 10px;">Loading molecule...</p>' +
                    '</div>' +
                '</div>'
            );
        } else {
            // 没有3Dmol容器，显示普通加载状态
            $display.html(
                '<div class="loading-overlay">' +
                    '<div class="loading-spinner"></div>' +
                    '<p style="margin-top: 10px;">Loading molecule...</p>' +
                '</div>'
            );
        }
        $uploadBtn.prop('disabled', true).html('<span class="loading"></span>Loading...');
    } else {
        // 清除加载状态 - 只移除加载覆盖层
        $display.find('.loading-overlay').remove();
        $uploadBtn.prop('disabled', false);
    }
}

// 更新文件加载完成状态
function updateFileLoadedState(viewerIndex, file, format, model) {
    // 更新状态指示器
    $('#status' + viewerIndex).removeClass('empty').addClass('loaded');
    $('#summary-status-' + viewerIndex).removeClass('empty').addClass('loaded');
    
    // 更新显示区域 - 只清除空状态和加载覆盖层，保留3Dmol容器
    var $display = $('#mol-display-' + viewerIndex);
    $display.addClass('loaded');
    $display.find('.empty-viewer, .loading-overlay').remove();
    
    // 确保3Dmol查看器容器存在且可见
    var canvas = $('#viewer-container-' + viewerIndex).find('canvas');
    if (canvas.length > 0) {
        console.log('✅ Canvas found in viewer container ' + viewerIndex + ', size: ' + canvas.width() + 'x' + canvas.height());
    } else {
        console.warn('❌ Canvas not found in viewer container ' + viewerIndex);
        // 如果canvas丢失，尝试重新渲染
        if (viewers[viewerIndex]) {
            console.log('🔄 Attempting to re-render viewer ' + viewerIndex);
            viewers[viewerIndex].resize();
            viewers[viewerIndex].render();
        }
    }
    
    // 更新上传按钮
    var $uploadBtn = $('#upload-btn-' + viewerIndex);
    $uploadBtn.html('<span>✅</span>Loaded').removeClass('file-upload-btn').addClass('file-upload-btn loaded');
    
    // 添加文件信息提示
    $uploadBtn.attr('title', 'Loaded: ' + file.name + ' (' + format.toUpperCase() + ')');
}

// 显示文件错误
function showFileError(viewerIndex, errorMessage) {
    $('#mol-display-' + viewerIndex).html(
        '<div class="empty-viewer error-state">' +
            '<div class="icon">❌</div>' +
            '<p style="color: #dc2626; font-weight: bold;">File Loading Error</p>' +
            '<p style="font-size: 14px; margin: 10px 0;">' + errorMessage + '</p>' +
            '<button onclick="retryFileLoad(' + viewerIndex + ')" style="margin-top: 10px; padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">Try Again</button>' +
        '</div>'
    );
    
    // 重置上传按钮
    $('#upload-btn-' + viewerIndex).html('<span>📁</span> Load File').prop('disabled', false);
    
    // 重置状态指示器
    $('#status' + viewerIndex).removeClass('loaded').addClass('empty');
    $('#summary-status-' + viewerIndex).removeClass('loaded').addClass('empty');
}

// 重试文件加载
function retryFileLoad(viewerIndex) {
    $('#file-input-' + viewerIndex).click();
}

// 更新分子信息
function updateMoleculeInfo(viewerIndex) {
    try {
        var mol = moleculeData[viewerIndex];
        if (mol) {
            $('#mol-name-' + viewerIndex).text(mol.name);
            $('#mol-format-' + viewerIndex).text(mol.format.toUpperCase());
            
            // 计算原子数量
            var atomCount = 0;
            try {
                if (mol.format === 'pdb') {
                    var lines = mol.content.split('\n');
                    atomCount = lines.filter(function(line) {
                        return line.startsWith('ATOM') || line.startsWith('HETATM');
                    }).length;
                } else if (mol.format === 'mol2') {
                    var lines = mol.content.split('\n');
                    var inAtomSection = false;
                    for (var i = 0; i < lines.length; i++) {
                        if (lines[i].includes('@<TRIPOS>ATOM')) {
                            inAtomSection = true;
                            continue;
                        }
                        if (lines[i].includes('@<TRIPOS>') && inAtomSection) {
                            break;
                        }
                        if (inAtomSection && lines[i].trim()) {
                            atomCount++;
                        }
                    }
                } else {
                    // MOL格式
                    var lines = mol.content.split('\n');
                    if (lines.length >= 4) {
                        var countsLine = lines[3];
                        atomCount = parseInt(countsLine.substr(0, 3)) || 0;
                    }
                }
            } catch (e) {
                console.warn('Error counting atoms:', e);
                atomCount = 'Unknown';
            }
            
            $('#mol-atoms-' + viewerIndex).text(atomCount);
        } else {
            $('#mol-name-' + viewerIndex).text('Not loaded');
            $('#mol-format-' + viewerIndex).text('-');
            $('#mol-atoms-' + viewerIndex).text('0');
        }
    } catch (error) {
        console.error('Error updating molecule info:', error);
    }
}

// 获取支持的文件类型信息
function getSupportedFileTypes() {
    return {
        'mol': {
            name: 'MDL Molfile',
            description: 'Chemical table file format',
            extensions: ['.mol']
        },
        'mol2': {
            name: 'Tripos MOL2',
            description: 'Complete molecular description format',
            extensions: ['.mol2']
        },
        'pdb': {
            name: 'Protein Data Bank',
            description: 'Standard format for protein structures',
            extensions: ['.pdb']
        }
    };
}

// 验证文件大小
function validateFileSize(file, maxSizeMB) {
    maxSizeMB = maxSizeMB || 50; // 默认最大50MB
    var maxSizeBytes = maxSizeMB * 1024 * 1024;
    
    if (file.size > maxSizeBytes) {
        throw new Error('File size (' + (file.size / 1024 / 1024).toFixed(2) + 'MB) exceeds maximum allowed size (' + maxSizeMB + 'MB)');
    }
    
    return true;
}

// 解析MOL2文件格式
function parseMol2File(content) {
    try {
        var lines = content.split('\n');
        var result = {
            name: 'Unknown Molecule',
            comment: '',
            atoms: [],
            bonds: [],
            format: 'MOL2'
        };
        
        var currentSection = '';
        var moleculeData = {};
        
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            
            if (line === '') continue;
            
            // 检测节标识符
            if (line.startsWith('@<TRIPOS>')) {
                currentSection = line.substring(9);
                continue;
            }
            
            // 处理分子信息节
            if (currentSection === 'MOLECULE') {
                if (!moleculeData.name) {
                    result.name = line || 'Unknown Molecule';
                    moleculeData.name = true;
                } else if (!moleculeData.counts) {
                    var parts = line.split(/\s+/);
                    if (parts.length >= 2) {
                        moleculeData.numAtoms = parseInt(parts[0]) || 0;
                        moleculeData.numBonds = parseInt(parts[1]) || 0;
                    }
                    moleculeData.counts = true;
                } else if (!moleculeData.type) {
                    moleculeData.type = true;
                } else if (!moleculeData.chargeType) {
                    moleculeData.chargeType = true;
                } else if (!moleculeData.comment) {
                    result.comment = line;
                    moleculeData.comment = true;
                }
            }
            
            // 处理原子节
            else if (currentSection === 'ATOM') {
                var parts = line.split(/\s+/);
                if (parts.length >= 6) {
                    var atom = {
                        id: parseInt(parts[0]),
                        name: parts[1],
                        x: parseFloat(parts[2]),
                        y: parseFloat(parts[3]),
                        z: parseFloat(parts[4]),
                        type: parts[5],
                        symbol: parts[1].replace(/[0-9]/g, '').charAt(0).toUpperCase()
                    };
                    
                    // 添加可选的残基信息
                    if (parts.length >= 7) atom.subst_id = parseInt(parts[6]);
                    if (parts.length >= 8) atom.subst_name = parts[7];
                    if (parts.length >= 9) atom.charge = parseFloat(parts[8]);
                    
                    result.atoms.push(atom);
                }
            }
            
            // 处理键节
            else if (currentSection === 'BOND') {
                var parts = line.split(/\s+/);
                if (parts.length >= 4) {
                    var bond = {
                        id: parseInt(parts[0]),
                        atom1: parseInt(parts[1]),
                        atom2: parseInt(parts[2]),
                        type: parts[3]
                    };
                    result.bonds.push(bond);
                }
            }
        }
        
        // 验证解析结果
        if (result.atoms.length === 0) {
            throw new Error('No atoms found in MOL2 file');
        }
        
        return result;
        
    } catch (error) {
        console.error('Error parsing MOL2 file:', error);
        throw new Error('Invalid MOL2 file format: ' + error.message);
    }
}

// 显示所有原子标号
function showAllAtomLabels(viewerIndex, model) {
    try {
        if (!model || !viewers[viewerIndex]) {
            console.warn('Model or viewer not available for showing atom labels');
            return;
        }
        
        var atoms = model.selectedAtoms({});
        var labelCount = 0;
        
        for (var i in atoms) {
            var atom = atoms[i];
            var atomId = atom.serial || atom.id || atom.index || (parseInt(i) + 1);
            var atomSymbol = atom.elem || atom.element || 'X';
            
            // 为每个原子添加标签
            atom.atomLabel = viewers[viewerIndex].addLabel(atomSymbol + atomId, {
                position: {x: atom.x, y: atom.y, z: atom.z},
                backgroundColor: "#f3f4f6",
                fontColor: "#374151",
                fontSize: 12,
                borderWidth: 1,
                padding: 2,
                borderColor: "#d1d5db",
                showBackground: true
            });
            
            // 标记原子状态
            atom.hasLabel = true;
            atom.isSelected = false;
            atom.atomId = atomId;
            atom.viewerIndex = viewerIndex;
            
            labelCount++;
        }
        
        viewers[viewerIndex].render();
        console.log('✅ Displayed ' + labelCount + ' atom labels for viewer ' + viewerIndex);
        
    } catch (error) {
        console.error('Error showing atom labels:', error);
    }
}

// 切换原子标签显示/隐藏
function toggleAtomLabels(viewerIndex) {
    try {
        if (!moleculeData[viewerIndex] || !moleculeData[viewerIndex].model) {
            console.warn('No molecule loaded for viewer ' + viewerIndex);
            return;
        }
        
        var model = moleculeData[viewerIndex].model;
        var atoms = model.selectedAtoms({});
        var anyLabelsVisible = false;
        
        // 检查是否有标签显示
        for (var i in atoms) {
            var atom = atoms[i];
            if (atom.hasLabel && atom.atomLabel) {
                anyLabelsVisible = true;
                break;
            }
        }
        
        if (anyLabelsVisible) {
            // 隐藏所有标签
            hideAllAtomLabels(viewerIndex);
        } else {
            // 显示所有标签
            showAllAtomLabels(viewerIndex, model);
        }
        
    } catch (error) {
        console.error('Error toggling atom labels:', error);
    }
}

// 隐藏所有原子标号
function hideAllAtomLabels(viewerIndex) {
    try {
        if (!moleculeData[viewerIndex] || !moleculeData[viewerIndex].model) {
            return;
        }
        
        var model = moleculeData[viewerIndex].model;
        var atoms = model.selectedAtoms({});
        var hiddenCount = 0;
        
        for (var i in atoms) {
            var atom = atoms[i];
            if (atom.hasLabel && atom.atomLabel) {
                viewers[viewerIndex].removeLabel(atom.atomLabel);
                atom.atomLabel = null;
                atom.hasLabel = false;
                hiddenCount++;
            }
        }
        
        viewers[viewerIndex].render();
        console.log('✅ Hidden ' + hiddenCount + ' atom labels for viewer ' + viewerIndex);
        
    } catch (error) {
        console.error('Error hiding atom labels:', error);
    }
}

// 验证文件扩展名
function validateFileExtension(filename) {
    var supportedExtensions = ['.mol', '.mol2', '.pdb', '.txt'];
    var extension = filename.toLowerCase().substr(filename.lastIndexOf('.'));
    
    if (supportedExtensions.indexOf(extension) === -1) {
        throw new Error('Unsupported file type. Please upload files with extensions: ' + supportedExtensions.join(', '));
    }
    
    return true;
}