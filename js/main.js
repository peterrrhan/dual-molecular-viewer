// js/main.js - 主要应用逻辑

// 全局变量
var viewers = {
    1: null,
    2: null
};

var moleculeData = {
    1: null,
    2: null
};

var selectedTargets = {
    1: new Set(),
    2: new Set()
};

// 应用初始化
$(document).ready(function() {
    console.log('Starting Dual Molecular Viewer...');
    
    // 等待3Dmol库加载，最多等待15秒
    var attempts = 0;
    var maxAttempts = 150; // 15秒，给网络加载更多时间
    
    function wait3DmolLoaded() {
        attempts++;
        
        if (typeof $3Dmol !== 'undefined') {
            try {
                console.log('✅ 3Dmol library detected, initializing application...');
                initializeApplication();
                console.log('✅ Application initialized successfully');
            } catch (error) {
                console.error('❌ Initialization error:', error);
                showLibraryError('Initialization failed: ' + error.message);
            }
        } else if (attempts < maxAttempts) {
            if (attempts % 10 === 0) { // 每秒显示一次
                console.log('⏳ Waiting for 3Dmol to load... (' + Math.floor(attempts/10) + '/' + Math.floor(maxAttempts/10) + ' seconds)');
            }
            setTimeout(wait3DmolLoaded, 100);
        } else {
            console.error('❌ 3Dmol library loading timeout after 15 seconds');
            showLibraryError('3Dmol library failed to load after 15 seconds. This might be due to network issues or firewall blocking external resources. Please check your internet connection and refresh the page.');
        }
    }
    
    wait3DmolLoaded();
});

// 显示库加载错误
function showLibraryError(message) {
    $('.mol-display').html(
        '<div class="empty-viewer error-state">' +
            '<div class="icon">⚠️</div>' +
            '<p style="color: #dc2626; font-weight: bold;">Library Loading Error</p>' +
            '<p style="font-size: 14px;">' + message + '</p>' +
            '<button onclick="location.reload()" style="margin-top: 10px; padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">Refresh Page</button>' +
        '</div>'
    );
}

// 初始化应用
function initializeApplication() {
    try {
        initializeViewers();
        bindEvents();
        console.log('All components initialized successfully');
    } catch (error) {
        console.error('Error during initialization:', error);
        throw error;
    }
}

// 初始化3D查看器
function initializeViewers() {
    try {
        // 检查3Dmol是否加载
        if (typeof $3Dmol === 'undefined') {
            throw new Error('3Dmol library not loaded. Please check your internet connection.');
        }
        
        console.log('3Dmol version:', $3Dmol.version || 'unknown');
        
        // 初始化两个3Dmol查看器
        var config = {
            backgroundColor: "white",
            defaultcolors: $3Dmol.rasmolElementColors
        };
        
        // 清空现有内容并创建查看器容器，让容器充满父元素
        $('#mol-display-1').empty().append('<div id="viewer-container-1" style="width: 100%; height: 100%; position: relative;"></div>');
        $('#mol-display-2').empty().append('<div id="viewer-container-2" style="width: 100%; height: 100%; position: relative;"></div>');
        
        console.log('Viewer containers created with 100% dimensions');
        
        // 等待DOM更新后再创建查看器
        setTimeout(function() {
            // 创建3Dmol查看器
            viewers[1] = $3Dmol.createViewer($("#viewer-container-1"), config);
            viewers[2] = $3Dmol.createViewer($("#viewer-container-2"), config);
            
            // 验证查看器创建成功
            if (!viewers[1] || !viewers[2]) {
                throw new Error('Failed to create 3Dmol viewers');
            }
            
            // 获取实际的容器尺寸并调整查看器
            var container1 = $('#viewer-container-1');
            var container2 = $('#viewer-container-2');
            var actualWidth1 = container1.width();
            var actualHeight1 = container1.height();
            var actualWidth2 = container2.width();
            var actualHeight2 = container2.height();
            
            console.log('Container 1 actual size:', actualWidth1 + 'x' + actualHeight1);
            console.log('Container 2 actual size:', actualWidth2 + 'x' + actualHeight2);
            
            // 确保查看器已正确初始化并调整大小
            viewers[1].resize();
            viewers[2].resize();
            viewers[1].render();
            viewers[2].render();
            
            console.log('3D viewers initialized successfully');
            console.log('Viewer 1:', viewers[1]);
            console.log('Viewer 2:', viewers[2]);
            
            // 验证canvas是否存在并检查尺寸
            setTimeout(function() {
                var canvas1 = $('#viewer-container-1').find('canvas');
                var canvas2 = $('#viewer-container-2').find('canvas');
                console.log('Canvas 1 found:', canvas1.length > 0, 'Size:', canvas1.width(), 'x', canvas1.height());
                console.log('Canvas 2 found:', canvas2.length > 0, 'Size:', canvas2.width(), 'x', canvas2.height());
                
                // 如果canvas尺寸不正确，强制调整
                if (canvas1.length > 0 && (canvas1.width() < actualWidth1 * 0.8 || canvas1.height() < actualHeight1 * 0.8)) {
                    console.log('🔧 Adjusting canvas 1 size...');
                    viewers[1].resize();
                    viewers[1].render();
                }
                if (canvas2.length > 0 && (canvas2.width() < actualWidth2 * 0.8 || canvas2.height() < actualHeight2 * 0.8)) {
                    console.log('🔧 Adjusting canvas 2 size...');
                    viewers[2].resize();
                    viewers[2].render();
                }
            }, 200);
        }, 100);
    } catch (error) {
        console.error('Error initializing viewers:', error);
        
        // 显示更友好的错误信息
        $('.mol-display').html(
            '<div class="empty-viewer error-state">' +
                '<div class="icon">⚠️</div>' +
                '<p style="color: #dc2626; font-weight: bold;">3D Viewer Error</p>' +
                '<p style="font-size: 14px;">Cannot load 3Dmol library.</p>' +
                '<p style="font-size: 12px;">Please refresh the page or check your internet connection.</p>' +
            '</div>'
        );
        
        throw error;
    }
}

// 绑定事件监听器
function bindEvents() {
    try {
        // 文件上传按钮
        $('#upload-btn-1').click(function() { 
            $('#file-input-1').click(); 
        });
        $('#upload-btn-2').click(function() { 
            $('#file-input-2').click(); 
        });
        
        // 文件输入变化
        $('#file-input-1').change(function(e) {
            if (e.target.files && e.target.files[0]) {
                loadMoleculeFile(1, e.target.files[0]);
            }
        });
        
        $('#file-input-2').change(function(e) {
            if (e.target.files && e.target.files[0]) {
                loadMoleculeFile(2, e.target.files[0]);
            }
        });

        // 控制按钮
        $('.control-btn').click(function() {
            try {
                var viewer = $(this).data('viewer');
                var style = $(this).data('style');
                var action = $(this).data('action');
                
                if (style) {
                    setMoleculeStyle(viewer, style);
                    $(this).siblings().removeClass('active');
                    $(this).addClass('active');
                } else if (action) {
                    performAction(viewer, action);
                    if (action !== 'recenter') {
                        $(this).toggleClass('active');
                    }
                }
            } catch (error) {
                console.error('Control button error:', error);
            }
        });

        // 清除按钮事件
        $('#clear-mol-1-btn').click(function() { 
            clearMoleculeTargets(1); 
        });
        $('#clear-mol-2-btn').click(function() { 
            clearMoleculeTargets(2); 
        });
        
        // 导出和比较按钮
        $('#export-btn').click(exportTargets);
        $('#compare-btn').click(compareMolecules);
        
        console.log('Event listeners bound successfully');
    } catch (error) {
        console.error('Error binding events:', error);
        throw error;
    }
}

// 更新按钮状态
function updateButtons() {
    try {
        var hasTargetsA = selectedTargets[1].size > 0;
        var hasTargetsB = selectedTargets[2].size > 0;
        var hasAnyTargets = hasTargetsA || hasTargetsB;
        var hasBothMolecules = moleculeData[1] && moleculeData[2];
        
        $('#clear-mol-1-btn').prop('disabled', !hasTargetsA);
        $('#clear-mol-2-btn').prop('disabled', !hasTargetsB);
        $('#export-btn').prop('disabled', !hasAnyTargets);
        $('#compare-btn').prop('disabled', !hasBothMolecules);
        
        // 更新按钮文本以显示选择数量
        if (hasTargetsA) {
            $('#clear-mol-1-btn').text('Clear Molecule A (' + selectedTargets[1].size + ')');
        } else {
            $('#clear-mol-1-btn').text('Clear Molecule A');
        }
        
        if (hasTargetsB) {
            $('#clear-mol-2-btn').text('Clear Molecule B (' + selectedTargets[2].size + ')');
        } else {
            $('#clear-mol-2-btn').text('Clear Molecule B');
        }
        
    } catch (error) {
        console.error('Error updating buttons:', error);
    }
}

// 显示状态消息
function showStatus(message, type, duration) {
    type = type || 'info';
    duration = duration || 3000;
    
    // 创建状态消息元素
    var statusEl = $('<div class="status-message ' + type + '">' + message + '</div>');
    
    // 添加到页面
    $('body').append(statusEl);
    
    // 样式
    statusEl.css({
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '500',
        zIndex: 1000,
        minWidth: '300px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        animation: 'slideIn 0.3s ease-out'
    });
    
    // 根据类型设置颜色
    switch(type) {
        case 'success':
            statusEl.css({
                backgroundColor: '#d1fae5',
                color: '#065f46',
                borderLeft: '4px solid #10b981'
            });
            break;
        case 'error':
            statusEl.css({
                backgroundColor: '#fee2e2',
                color: '#b91c1c',
                borderLeft: '4px solid #ef4444'
            });
            break;
        case 'warning':
            statusEl.css({
                backgroundColor: '#fef3c7',
                color: '#92400e',
                borderLeft: '4px solid #f59e0b'
            });
            break;
        default:
            statusEl.css({
                backgroundColor: '#dbeafe',
                color: '#1e40af',
                borderLeft: '4px solid #3b82f6'
            });
    }
    
    // 自动移除
    setTimeout(function() {
        statusEl.fadeOut(300, function() {
            statusEl.remove();
        });
    }, duration);
}

// 添加CSS动画
$('<style>')
    .prop('type', 'text/css')
    .html(
        '@keyframes slideIn {' +
            'from { transform: translateX(100%); opacity: 0; }' +
            'to { transform: translateX(0); opacity: 1; }' +
        '}' +
        '.status-message { transition: all 0.3s ease; }'
    )
    .appendTo('head');

// 全局错误处理
window.addEventListener('error', function(event) {
    if (event.error && event.error.message) {
        console.error('Global error caught:', event.error);
        showStatus('An unexpected error occurred: ' + event.error.message, 'error');
    } else {
        console.error('Global error caught (no details):', event);
    }
});

// 比较分子功能
function compareMolecules() {
    try {
        if (!moleculeData[1] || !moleculeData[2]) {
            showStatus('Please load both molecules before comparison', 'warning');
            return;
        }
        
        var selectedA = selectedTargets[1].size;
        var selectedB = selectedTargets[2].size;
        var nameA = moleculeData[1].name || 'Molecule A';
        var nameB = moleculeData[2].name || 'Molecule B';
        
        var comparisonText = 'Molecular Comparison Summary:\n\n' +
            nameA + ': ' + selectedA + ' targets selected\n' +
            nameB + ': ' + selectedB + ' targets selected\n\n';
            
        if (selectedA > 0 && selectedB > 0) {
            comparisonText += 'Both molecules have selected targets for comparison.\n';
            comparisonText += 'Detailed comparison features will be implemented here.';
        } else if (selectedA > 0 || selectedB > 0) {
            comparisonText += 'Only one molecule has selected targets.\n';
            comparisonText += 'Select targets in both molecules for meaningful comparison.';
        } else {
            comparisonText += 'No targets selected in either molecule.\n';
            comparisonText += 'Please select targets before comparison.';
        }
        
        alert(comparisonText);
        showStatus('Comparison completed', 'success');
        
    } catch (error) {
        console.error('Error comparing molecules:', error);
        showStatus('Error comparing molecules: ' + error.message, 'error');
    }
}