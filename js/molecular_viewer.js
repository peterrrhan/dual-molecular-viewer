// js/molecular-viewer.js - 3D分子查看器功能

// 初始化原子点击选择功能
function initializeAtomClickSelection(viewerIndex, model) {
    try {
        if (!model) {
            console.warn('No model provided for atom click selection');
            return;
        }
        
        var atoms = model.selectedAtoms({});
        
        // 设置所有原子的点击属性
        for (var i in atoms) {
            var atom = atoms[i];
            atom.clickable = true;
            atom.isSelected = false;
            atom.hasLabel = false;
            atom.viewerIndex = viewerIndex;
            
            // 使用闭包确保正确的参数传递
            atom.callback = (function(viewerIdx) {
                return function(clickedAtom, viewer) {
                    handleAtomClick(clickedAtom, viewer, viewerIdx);
                };
            })(viewerIndex);
        }
        
        console.log('Atom click selection initialized for viewer ' + viewerIndex);
    } catch (error) {
        console.error('Error initializing atom click selection:', error);
    }
}

// 处理原子点击事件
function handleAtomClick(atom, viewer, viewerIndex) {
    try {
        var atomId = atom.atomId || atom.serial || atom.id || atom.index || Math.random().toString(36).substr(2, 9);
        var atomSymbol = atom.elem || atom.element || 'X';
        
        if (!atom.isSelected) {
            // 选择原子 - 添加高亮效果和选择标签
            atom.isSelected = true;
            
            // 添加选择标签（与原有标签不同的样式）
            atom.selectionLabel = viewer.addLabel('✓' + atomSymbol + atomId, {
                position: {x: atom.x, y: atom.y + 0.8, z: atom.z},
                backgroundColor: viewerIndex === 1 ? "#3b82f6" : "#ef4444",
                fontColor: "white",
                fontSize: 14,
                borderWidth: 1.5,
                padding: 3,
                borderColor: "white"
            });
            
            // 添加高亮球体
            atom.selectionSphere1 = viewer.addSphere({
                center: {x: atom.x, y: atom.y, z: atom.z},
                radius: 0.5,
                color: viewerIndex === 1 ? '#3b82f6' : '#ef4444',
                opacity: 0.7
            });
            
            // 添加外层光晕效果
            atom.selectionSphere2 = viewer.addSphere({
                center: {x: atom.x, y: atom.y, z: atom.z},
                radius: 0.7,
                color: viewerIndex === 1 ? '#60a5fa' : '#fca5a5',
                opacity: 0.3
            });
            
            // 添加到选中集合
            selectedTargets[viewerIndex].add(atomId);
            
            // 添加到显示列表
            addTargetToList(viewerIndex, atom, atomId);
            
            showStatus('Selected atom ' + atomSymbol + atomId + ' in Molecule ' + (viewerIndex === 1 ? 'A' : 'B'), 'success', 1500);
            
        } else {
            // 取消选择原子 - 移除高亮效果
            atom.isSelected = false;
            
            // 移除选择标签
            if (atom.selectionLabel) {
                viewer.removeLabel(atom.selectionLabel);
                atom.selectionLabel = null;
            }
            
            // 移除高亮球体
            if (atom.selectionSphere1) {
                // 3Dmol没有直接移除sphere的方法，需要重新应用样式
                var currentStyle = $('.control-btn[data-viewer="' + viewerIndex + '"].active').data('style') || 'stick';
                setMoleculeStyle(viewerIndex, currentStyle);
            }
            
            // 从选中集合移除
            selectedTargets[viewerIndex].delete(atomId);
            
            // 从显示列表移除
            removeTargetFromList(viewerIndex, atomId);
            
            showStatus('Deselected atom ' + atomSymbol + atomId + ' in Molecule ' + (viewerIndex === 1 ? 'A' : 'B'), 'info', 1500);
        }
        
        viewer.render();
        updateButtons();
    } catch (error) {
        console.error('Error handling atom click:', error);
        showStatus('Error selecting atom', 'error');
    }
}

// 设置分子显示样式
function setMoleculeStyle(viewerIndex, style) {
    try {
        var viewer = viewers[viewerIndex];
        if (!viewer || !moleculeData[viewerIndex]) return;
        
        viewer.removeAllSurfaces();
        viewer.removeAllShapes();
        
        switch(style) {
            case 'stick':
                viewer.setStyle({}, {stick: {}});
                break;
            case 'line':
                viewer.setStyle({}, {line: {width: 3.0}});
                break;
            case 'sphere':
                viewer.setStyle({}, {sphere: {}});
                break;
            case 'cartoon':
                if (moleculeData[viewerIndex].format === 'pdb') {
                    viewer.setStyle({}, {cartoon: {color: 'spectrum'}});
                } else {
                    showStatus('Cartoon style is only available for PDB files', 'warning');
                    viewer.setStyle({}, {stick: {}});
                    // 重置按钮状态
                    $('.control-btn[data-viewer="' + viewerIndex + '"]').removeClass('active');
                    $('.control-btn[data-viewer="' + viewerIndex + '"][data-style="stick"]').addClass('active');
                    return;
                }
                break;
        }
        
        // 重新添加所有原子标签和选中原子的高亮
        var model = moleculeData[viewerIndex].model;
        if (model) {
            var atoms = model.selectedAtoms({});
            for (var i in atoms) {
                var atom = atoms[i];
                
                // 重新添加所有原子的基础标签（如果标签功能启用）
                if (atom.hasLabel && atom.atomLabel) {
                    var atomId = atom.atomId || atom.serial || atom.id || atom.index || (parseInt(i) + 1);
                    var atomSymbol = atom.elem || atom.element || 'X';
                    atom.atomLabel = viewer.addLabel(atomSymbol + atomId, {
                        position: {x: atom.x, y: atom.y, z: atom.z},
                        backgroundColor: "#f3f4f6",
                        fontColor: "#374151",
                        fontSize: 12,
                        borderWidth: 1,
                        padding: 2,
                        borderColor: "#d1d5db",
                        showBackground: true
                    });
                }
                
                // 重新添加选中原子的高亮效果
                if (atom.isSelected) {
                    var atomId = atom.atomId || atom.serial || atom.id || atom.index;
                    var atomSymbol = atom.elem || atom.element || 'X';
                    
                    // 重新添加选择标签
                    atom.selectionLabel = viewer.addLabel('✓' + atomSymbol + atomId, {
                        position: {x: atom.x, y: atom.y + 0.8, z: atom.z},
                        backgroundColor: viewerIndex === 1 ? "#3b82f6" : "#ef4444",
                        fontColor: "white",
                        fontSize: 14,
                        borderWidth: 1.5,
                        padding: 3,
                        borderColor: "white"
                    });
                    
                    // 重新添加高亮球体
                    viewer.addSphere({
                        center: {x: atom.x, y: atom.y, z: atom.z},
                        radius: 0.5,
                        color: viewerIndex === 1 ? '#3b82f6' : '#ef4444',
                        opacity: 0.7
                    });
                    
                    // 重新添加外层光晕
                    viewer.addSphere({
                        center: {x: atom.x, y: atom.y, z: atom.z},
                        radius: 0.7,
                        color: viewerIndex === 1 ? '#60a5fa' : '#fca5a5',
                        opacity: 0.3
                    });
                }
            }
        }
        
        viewer.render();
    } catch (error) {
        console.error('Error setting molecule style:', error);
        showStatus('Error changing display style', 'error');
    }
}

// 执行查看器操作
function performAction(viewerIndex, action) {
    try {
        var viewer = viewers[viewerIndex];
        if (!viewer) return;
        
        switch(action) {
            case 'recenter':
                viewer.zoomTo();
                viewer.render();
                showStatus('Molecule ' + (viewerIndex === 1 ? 'A' : 'B') + ' recentered', 'info', 1500);
                break;
            case 'labels':
                // 切换原子标签显示/隐藏
                toggleAtomLabels(viewerIndex);
                var labelsVisible = checkIfLabelsVisible(viewerIndex);
                showStatus('Atom labels ' + (labelsVisible ? 'shown' : 'hidden') + ' for Molecule ' + (viewerIndex === 1 ? 'A' : 'B'), 'info', 1500);
                break;
        }
    } catch (error) {
        console.error('Error performing action:', error);
        showStatus('Error performing action', 'error');
    }
}

// 检查标签是否可见
function checkIfLabelsVisible(viewerIndex) {
    try {
        if (!moleculeData[viewerIndex] || !moleculeData[viewerIndex].model) {
            return false;
        }
        
        var model = moleculeData[viewerIndex].model;
        var atoms = model.selectedAtoms({});
        
        for (var i in atoms) {
            var atom = atoms[i];
            if (atom.hasLabel && atom.atomLabel) {
                return true;
            }
        }
        
        return false;
    } catch (error) {
        console.error('Error checking label visibility:', error);
        return false;
    }
}

// 添加目标到列表
function addTargetToList(viewerIndex, atom, atomId) {
    try {
        var $list = $('#selected-targets-mol-' + viewerIndex);
        
        // 如果是空状态，清除提示
        if ($list.find('.empty-viewer').length) {
            $list.empty();
        }
        
        var atomSymbol = atom.elem || atom.element || 'X';
        var coords = '(' + atom.x.toFixed(3) + ', ' + atom.y.toFixed(3) + ', ' + atom.z.toFixed(3) + ')';
        
        // 创建目标项
        var targetHtml = '<div class="target-item" data-id="' + atomId + '">' +
            '<span class="target-info">' +
                '<strong>' + atomSymbol + atomId + '</strong> ' + coords +
            '</span>' +
            '<button class="remove-btn" onclick="removeTargetFromViewer(' + viewerIndex + ', \'' + atomId + '\')" title="Remove this target">' +
                '×' +
            '</button>' +
        '</div>';
        
        $list.append(targetHtml);
        
        // 添加进入动画
        var $newItem = $list.find('.target-item[data-id="' + atomId + '"]');
        $newItem.hide().fadeIn(300);
        
    } catch (error) {
        console.error('Error adding target to list:', error);
    }
}

// 从列表移除目标
function removeTargetFromList(viewerIndex, atomId) {
    try {
        var $item = $('#selected-targets-mol-' + viewerIndex + ' [data-id="' + atomId + '"]');
        
        // 添加退出动画
        $item.fadeOut(300, function() {
            $item.remove();
            
            // 如果列表为空，显示空状态
            var $list = $('#selected-targets-mol-' + viewerIndex);
            if ($list.find('.target-item').length === 0) {
                $list.html('<div class="empty-viewer"><p>No targets selected in Molecule ' + (viewerIndex === 1 ? 'A' : 'B') + '</p></div>');
            }
        });
        
    } catch (error) {
        console.error('Error removing target from list:', error);
    }
}

// 全局函数，供HTML按钮调用
window.removeTargetFromViewer = function(viewerIndex, atomId) {
    try {
        // 在3D视图中取消选择该原子
        var model = moleculeData[viewerIndex] ? moleculeData[viewerIndex].model : null;
        if (model) {
            var atoms = model.selectedAtoms({});
            for (var i in atoms) {
                var atom = atoms[i];
                var id = atom.serial || atom.id || atom.index;
                if (id == atomId && atom.isSelected) {
                    handleAtomClick(atom, viewers[viewerIndex], viewerIndex);
                    break;
                }
            }
        }
    } catch (error) {
        console.error('Error removing target from viewer:', error);
    }
};

// 清除分子的所有目标
function clearMoleculeTargets(viewerIndex) {
    try {
        // 清除所有选中的原子
        selectedTargets[viewerIndex].clear();
        
        // 清除3D视图中的标签和高亮
        viewers[viewerIndex].removeAllLabels();
        viewers[viewerIndex].removeAllSurfaces();
        viewers[viewerIndex].removeAllShapes();
        
        // 重置原子状态
        var model = moleculeData[viewerIndex] ? moleculeData[viewerIndex].model : null;
        if (model) {
            var atoms = model.selectedAtoms({});
            for (var i in atoms) {
                var atom = atoms[i];
                atom.hasLabel = false;
                atom.isSelected = false;
                atom.clickLabel = null;
            }
        }
        
        // 重新应用样式
        var currentStyle = $('.control-btn[data-viewer="' + viewerIndex + '"].active').data('style') || 'stick';
        setMoleculeStyle(viewerIndex, currentStyle);
        
        // 清除列表
        var $list = $('#selected-targets-mol-' + viewerIndex);
        $list.fadeOut(200, function() {
            $list.html('<div class="empty-viewer"><p>No targets selected in Molecule ' + (viewerIndex === 1 ? 'A' : 'B') + '</p></div>');
            $list.fadeIn(200);
        });
        
        viewers[viewerIndex].render();
        updateButtons();
        
        showStatus('Cleared all selections in Molecule ' + (viewerIndex === 1 ? 'A' : 'B'), 'success');
        
    } catch (error) {
        console.error('Error clearing molecule targets:', error);
        showStatus('Error clearing selections', 'error');
    }
}

// 获取原子详细信息
function getAtomDetails(atom) {
    try {
        var details = {
            id: atom.serial || atom.id || atom.index,
            symbol: atom.elem || atom.element || 'X',
            coordinates: {
                x: parseFloat(atom.x.toFixed(3)),
                y: parseFloat(atom.y.toFixed(3)),
                z: parseFloat(atom.z.toFixed(3))
            }
        };
        
        // PDB特有信息
        if (atom.resn) {
            details.residue = atom.resn;
            details.residueNumber = atom.resi;
            details.chain = atom.chain;
            details.atomName = atom.atom;
        }
        
        // 其他属性
        if (atom.charge !== undefined) {
            details.charge = atom.charge;
        }
        
        return details;
    } catch (error) {
        console.error('Error getting atom details:', error);
        return null;
    }
}

// 高亮特定原子（用于搜索等功能）
function highlightAtom(viewerIndex, atomId, temporary) {
    temporary = temporary || false;
    
    try {
        var model = moleculeData[viewerIndex] ? moleculeData[viewerIndex].model : null;
        if (!model) return false;
        
        var atoms = model.selectedAtoms({});
        for (var i in atoms) {
            var atom = atoms[i];
            var id = atom.serial || atom.id || atom.index;
            if (id == atomId) {
                var viewer = viewers[viewerIndex];
                
                // 添加临时高亮
                viewer.addSphere({
                    center: {x: atom.x, y: atom.y, z: atom.z},
                    radius: 0.8,
                    color: '#fbbf24',
                    opacity: 0.6
                });
                
                viewer.render();
                
                // 如果是临时高亮，3秒后移除
                if (temporary) {
                    setTimeout(function() {
                        var currentStyle = $('.control-btn[data-viewer="' + viewerIndex + '"].active').data('style') || 'stick';
                        setMoleculeStyle(viewerIndex, currentStyle);
                    }, 3000);
                }
                
                return true;
            }
        }
        
        return false;
    } catch (error) {
        console.error('Error highlighting atom:', error);
        return false;
    }
}