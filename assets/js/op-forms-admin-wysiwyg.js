(function($) {
    'use strict';

    let formConfig = {
        questions: [],
        segmentsEnabled: false,
        segments: []
    };

    let questionCounter = 0;
    let sortableInstance = null;
    let saveTimeout = null;
    let isDraggingFromSidebar = false;

    // Map admin types to frontend types
    const typeMapping = {
        text: 'short_text',
        textarea: 'long_text',
        email: 'email',
        phone: 'phone',
        number: 'number',
        radio: 'single_choice',
        checkbox: 'multiple_choice',
        select: 'dropdown'
    };

    // Reverse mapping for display
    const reverseTypeMapping = {
        short_text: 'text',
        long_text: 'textarea',
        email: 'email',
        phone: 'phone',
        number: 'number',
        single_choice: 'radio',
        multiple_choice: 'checkbox',
        dropdown: 'select'
    };

    // Question type icons mapping (using admin types)
    const typeIcons = {
        text: 'dashicons-edit',
        textarea: 'dashicons-text',
        email: 'dashicons-email',
        phone: 'dashicons-phone',
        number: 'dashicons-calculator',
        radio: 'dashicons-marker',
        checkbox: 'dashicons-yes',
        select: 'dashicons-menu'
    };

    // Question type labels
    const typeLabels = {
        text: 'Text',
        textarea: 'Long Text',
        email: 'Email',
        phone: 'Phone',
        number: 'Number',
        radio: 'Single Choice',
        checkbox: 'Multiple Choice',
        select: 'Dropdown'
    };

    // Initialize
    $(document).ready(function() {
        loadConfig();
        initDragDrop();
        renderBuilder();
        initSegmentation();
    });

    // Load existing config and convert types
    function loadConfig() {
        const configInput = $('#op-form-config-input').val();
        if (configInput) {
            try {
                formConfig = JSON.parse(configInput);
                if (!formConfig.questions) formConfig.questions = [];
                if (!formConfig.segments) formConfig.segments = [];
                if (typeof formConfig.segmentsEnabled === 'undefined') {
                    formConfig.segmentsEnabled = false;
                }

                // Convert frontend types to admin types for display
                formConfig.questions = formConfig.questions.map(q => {
                    if (reverseTypeMapping[q.type]) {
                        const adminType = reverseTypeMapping[q.type];

                        // Convert options format from {label, value} to simple strings
                        if (q.options && Array.isArray(q.options) && q.options.length > 0) {
                            if (typeof q.options[0] === 'object' && q.options[0].label) {
                                q.options = q.options.map(opt => opt.label);
                            }
                        }

                        return { ...q, type: adminType };
                    }
                    return q;
                });

                // Set question counter to max ID + 1
                if (formConfig.questions.length > 0) {
                    const maxId = Math.max(...formConfig.questions.map(q => {
                        const match = q.id.match(/\d+/);
                        return match ? parseInt(match[0]) : 0;
                    }));
                    questionCounter = maxId + 1;
                }
            } catch (e) {
                console.error('Failed to parse config:', e);
            }
        }
    }

    // Initialize drag and drop
    function initDragDrop() {
        const builderEl = document.getElementById('op-questions-builder');
        if (!builderEl) return;

        // Initialize sortable for reordering (will be set up after questions are added)
        initSortable();

        // Handle drag from elements list using native HTML5 drag-drop
        const elementItems = document.querySelectorAll('.op-element-item');
        elementItems.forEach(function(item) {
            item.addEventListener('dragstart', function(e) {
                isDraggingFromSidebar = true;
                const type = this.getAttribute('data-type');
                e.dataTransfer.setData('text/plain', type);
                e.dataTransfer.effectAllowed = 'copy';
                this.style.opacity = '0.5';
            });

            item.addEventListener('dragend', function(e) {
                isDraggingFromSidebar = false;
                this.style.opacity = '1';
            });

            // Click to add (alternative to drag-drop)
            item.addEventListener('click', function() {
                const type = this.getAttribute('data-type');
                addQuestion(type);
            });
        });

        // Handle drop in builder using native events
        builderEl.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            this.classList.add('drag-over');
        });

        builderEl.addEventListener('dragleave', function(e) {
            // Only remove class if leaving the builder entirely
            if (e.target === this) {
                this.classList.remove('drag-over');
            }
        });

        builderEl.addEventListener('drop', function(e) {
            const type = e.dataTransfer.getData('text/plain');

            // Only create question if dragging FROM sidebar
            if (isDraggingFromSidebar && type && type.length > 0) {
                e.preventDefault();
                e.stopPropagation();
                this.classList.remove('drag-over');
                addQuestion(type);
                isDraggingFromSidebar = false;
            } else {
                // Sortable is handling this reorder - just remove visual feedback
                this.classList.remove('drag-over');
            }
        });
    }

    // Initialize Sortable.js for reordering questions
    function initSortable() {
        const builderEl = document.getElementById('op-questions-builder');
        if (!builderEl) return;

        // Safely destroy existing instance
        if (sortableInstance) {
            try {
                sortableInstance.destroy();
                sortableInstance = null;
            } catch (e) {
                // Ignore errors if instance is already invalid
                sortableInstance = null;
            }
        }

        // Only create sortable if there are questions
        if (formConfig.questions.length > 0) {
            // Small delay to ensure DOM is ready
            setTimeout(function() {
                sortableInstance = new Sortable(builderEl, {
                    animation: 150,
                    ghostClass: 'sortable-ghost',
                    dragClass: 'sortable-drag',
                    handle: '.op-builder-question-drag',
                    filter: '.op-builder-empty-state',
                    draggable: '.op-builder-question',
                    onEnd: function(evt) {
                        // Reorder questions array
                        const movedItem = formConfig.questions.splice(evt.oldIndex, 1)[0];
                        formConfig.questions.splice(evt.newIndex, 0, movedItem);
                        saveConfig(true); // Immediate save for drag-drop
                        // DON'T re-render - Sortable already moved the DOM element
                        // renderBuilder() would destroy the DOM and break Sortable
                    }
                });
            }, 10);
        }
    }

    // Add a new question
    function addQuestion(adminType) {
        const question = {
            id: 'q' + (++questionCounter),
            type: adminType,
            label: 'Type a question',
            description: '',
            required: false,
            options: (adminType === 'radio' || adminType === 'checkbox' || adminType === 'select') ?
                ['Option 1', 'Option 2'] : undefined
        };

        formConfig.questions.push(question);
        saveConfig();
        renderBuilder();

        // Auto-focus the label input for the new question
        setTimeout(() => {
            const $newQuestion = $('.op-builder-question[data-id="' + question.id + '"]');
            $newQuestion.find('.op-inline-label').focus().select();
        }, 100);
    }

    // Render the builder
    function renderBuilder() {
        const $builder = $('#op-questions-builder');

        if (formConfig.questions.length === 0) {
            $builder.html(`
                <div class="op-builder-empty-state">
                    <span class="dashicons dashicons-arrow-left-alt"></span>
                    <p>Drag form elements here to build your form</p>
                </div>
            `);
            initSortable();
            return;
        }

        let html = '';
        formConfig.questions.forEach((question) => {
            const adminType = question.type;
            const icon = typeIcons[adminType] || 'dashicons-edit';
            const typeLabel = typeLabels[adminType] || adminType;
            const hasOptions = adminType === 'radio' || adminType === 'checkbox' || adminType === 'select';

            html += `
                <div class="op-builder-question" data-id="${question.id}">
                    <div class="op-question-header">
                        <div class="op-builder-question-drag">
                            <span class="dashicons dashicons-move"></span>
                        </div>
                        <div class="op-question-actions">
                            <button type="button" class="button-link op-duplicate-question" data-id="${question.id}" title="Duplicate">
                                <span class="dashicons dashicons-admin-page"></span>
                            </button>
                            <button type="button" class="button-link op-delete-question" data-id="${question.id}" title="Delete">
                                <span class="dashicons dashicons-trash"></span>
                            </button>
                        </div>
                    </div>

                    <div class="op-question-body">
                        <div class="op-question-icon">
                            <span class="dashicons ${icon}"></span>
                        </div>
                        <div class="op-question-content">
                            <input type="text"
                                   class="op-inline-label"
                                   data-id="${question.id}"
                                   value="${escapeHtml(question.label)}"
                                   placeholder="Type a question" />

                            <input type="text"
                                   class="op-inline-description"
                                   data-id="${question.id}"
                                   value="${escapeHtml(question.description || '')}"
                                   placeholder="Type a description" />

                            ${hasOptions ? renderOptionsEditor(question) : renderFieldPreview(question)}

                            <div class="op-question-meta">
                                <label class="op-required-toggle">
                                    <input type="checkbox"
                                           class="op-inline-required"
                                           data-id="${question.id}"
                                           ${question.required ? 'checked' : ''} />
                                    Required
                                </label>
                                <span class="op-type-label">${typeLabel}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        $builder.html(html);
        attachInlineHandlers();

        // Reinitialize Sortable after rendering
        initSortable();
    }

    // Render options editor for radio/checkbox/select
    function renderOptionsEditor(question) {
        let html = '<div class="op-options-editor">';

        (question.options || []).forEach((option, index) => {
            // Handle both string and object formats
            const optionLabel = typeof option === 'string' ? option : (option.label || '');

            const iconClass = question.type === 'checkbox' ? 'dashicons-yes' :
                            question.type === 'select' ? 'dashicons-menu' : 'dashicons-marker';

            html += `
                <div class="op-option-item">
                    <span class="dashicons ${iconClass} op-option-icon"></span>
                    <input type="text"
                           class="op-inline-option"
                           data-id="${question.id}"
                           data-index="${index}"
                           value="${escapeHtml(optionLabel)}"
                           placeholder="Option ${index + 1}" />
                    <button type="button"
                            class="button-link op-remove-option"
                            data-id="${question.id}"
                            data-index="${index}">
                        <span class="dashicons dashicons-no-alt"></span>
                    </button>
                </div>
            `;
        });

        html += `
            <button type="button"
                    class="button button-small op-add-option"
                    data-id="${question.id}">
                <span class="dashicons dashicons-plus-alt"></span> Add Option
            </button>
        `;
        html += '</div>';

        return html;
    }

    // Render field preview for non-option fields
    function renderFieldPreview(question) {
        const placeholders = {
            text: 'Type your answer here...',
            textarea: 'Type your answer here...',
            email: 'name@example.com',
            phone: '(555) 000-0000',
            number: '0'
        };

        const placeholder = placeholders[question.type] || 'Answer';

        if (question.type === 'textarea') {
            return `<textarea class="op-field-preview" disabled placeholder="${placeholder}"></textarea>`;
        } else {
            return `<input type="text" class="op-field-preview" disabled placeholder="${placeholder}" />`;
        }
    }

    // Attach inline editing handlers
    function attachInlineHandlers() {
        // Label editing
        $('.op-inline-label').on('input', function() {
            const questionId = $(this).data('id');
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question) {
                question.label = $(this).val();
                saveConfig();
            }
        });

        // Description editing
        $('.op-inline-description').on('input', function() {
            const questionId = $(this).data('id');
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question) {
                question.description = $(this).val();
                saveConfig();
            }
        });

        // Required toggle
        $('.op-inline-required').on('change', function() {
            const questionId = $(this).data('id');
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question) {
                question.required = $(this).is(':checked');
                saveConfig();
            }
        });

        // Option editing
        $('.op-inline-option').on('input', function() {
            const questionId = $(this).data('id');
            const index = parseInt($(this).data('index'));
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question && question.options) {
                question.options[index] = $(this).val();
                saveConfig();
            }
        });

        // Add option
        $('.op-add-option').on('click', function() {
            const questionId = $(this).data('id');
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question && question.options) {
                question.options.push('Option ' + (question.options.length + 1));
                saveConfig();
                renderBuilder();
            }
        });

        // Remove option
        $('.op-remove-option').on('click', function() {
            const questionId = $(this).data('id');
            const index = parseInt($(this).data('index'));
            const question = formConfig.questions.find(q => q.id === questionId);
            if (question && question.options && question.options.length > 1) {
                question.options.splice(index, 1);
                saveConfig();
                renderBuilder();
            }
        });

        // Duplicate question
        $('.op-duplicate-question').on('click', function() {
            duplicateQuestion($(this).data('id'));
        });

        // Delete question
        $('.op-delete-question').on('click', function() {
            if (confirm('Are you sure you want to delete this question?')) {
                deleteQuestion($(this).data('id'));
            }
        });
    }

    // Duplicate question
    function duplicateQuestion(questionId) {
        const question = formConfig.questions.find(q => q.id === questionId);
        if (!question) return;

        const duplicate = JSON.parse(JSON.stringify(question));
        duplicate.id = 'q' + (++questionCounter);
        duplicate.label = question.label + ' (Copy)';

        const index = formConfig.questions.findIndex(q => q.id === questionId);
        formConfig.questions.splice(index + 1, 0, duplicate);

        saveConfig();
        renderBuilder();
    }

    // Delete question
    function deleteQuestion(questionId) {
        formConfig.questions = formConfig.questions.filter(q => q.id !== questionId);
        saveConfig();
        renderBuilder();
    }

    // Initialize segmentation
    function initSegmentation() {
        const $checkbox = $('#op-segments-enabled');
        const $wrapper = $('#op-segments-wrapper');

        $checkbox.prop('checked', formConfig.segmentsEnabled);
        if (formConfig.segmentsEnabled) {
            $wrapper.show();
        }

        $checkbox.on('change', function() {
            formConfig.segmentsEnabled = $(this).is(':checked');
            $wrapper.toggle(formConfig.segmentsEnabled);
            saveConfig();
        });
    }

    // Save config - convert admin types to frontend types (with debouncing)
    function saveConfig(immediate) {
        // Clear existing timeout
        if (saveTimeout) {
            clearTimeout(saveTimeout);
        }

        // If immediate save requested (for drag-drop, delete, etc), save now
        if (immediate === true) {
            doSaveConfig();
        } else {
            // Otherwise debounce for 500ms (for typing)
            saveTimeout = setTimeout(doSaveConfig, 500);
        }
    }

    // Actually perform the save
    function doSaveConfig() {
        // Clone config and convert types for frontend
        const configToSave = {
            ...formConfig,
            questions: formConfig.questions.map(q => {
                const frontendType = typeMapping[q.type] || q.type;
                const questionCopy = { ...q, type: frontendType };

                // Convert options from strings to {label, value} format for frontend
                if (questionCopy.options && Array.isArray(questionCopy.options)) {
                    questionCopy.options = questionCopy.options.map(opt => {
                        if (typeof opt === 'string') {
                            return { label: opt, value: opt };
                        }
                        return opt;
                    });
                }

                return questionCopy;
            })
        };

        const configJson = JSON.stringify(configToSave);
        $('#op-form-config-input').val(configJson);
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

})(jQuery);
