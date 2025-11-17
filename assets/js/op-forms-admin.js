(function($) {
    'use strict';

    $(document).ready(function() {
        const $configInput = $('#op-form-config-input');
        if ($configInput.length === 0) return;

        let config = JSON.parse($configInput.val());

        // Initialize UI
        renderQuestions();
        renderSegments();

        // Set initial segmentation checkbox state
        $('#op-segments-enabled').prop('checked', config.segmentsEnabled || false);
        if (config.segmentsEnabled) {
            $('#op-segments-wrapper').show();
        }

        // Event: Add Question
        $('#op-add-question').on('click', function() {
            const newQuestion = {
                id: 'question_' + Date.now(),
                label: 'New Question',
                type: 'short_text',
                required: false,
                caption: '',
                options: [],
                next: ''
            };
            config.questions.push(newQuestion);
            renderQuestions();
            saveConfig();
        });

        // Event: Toggle Segmentation
        $('#op-segments-enabled').on('change', function() {
            config.segmentsEnabled = $(this).is(':checked');
            if (config.segmentsEnabled) {
                $('#op-segments-wrapper').slideDown();
            } else {
                $('#op-segments-wrapper').slideUp();
            }
            saveConfig();
        });

        // Event: Add Segment
        $('#op-add-segment').on('click', function() {
            const newSegment = {
                id: 'segment_' + Date.now(),
                name: 'New Segment',
                conditions: [],
                behavior: 'thankyou',
                ctaTitle: '',
                ctaDesc: '',
                ctaBtnLabel: '',
                ctaBtnUrl: '',
                redirectUrl: ''
            };
            config.segments.push(newSegment);
            renderSegments();
            saveConfig();
        });

        // Render Questions
        function renderQuestions() {
            const $list = $('#op-questions-list');
            $list.empty();

            config.questions.forEach((question, index) => {
                const $item = $(`
                    <div class="op-question-item" data-index="${index}">
                        <div class="op-question-header">
                            <strong>${escapeHtml(question.label)} <small>(${escapeHtml(question.id)})</small></strong>
                            <div class="op-question-controls">
                                <button type="button" class="button button-small op-edit-question">Edit</button>
                                <button type="button" class="button button-small op-move-up" ${index === 0 ? 'disabled' : ''}>↑</button>
                                <button type="button" class="button button-small op-move-down" ${index === config.questions.length - 1 ? 'disabled' : ''}>↓</button>
                                <button type="button" class="button button-small op-delete-question">Delete</button>
                            </div>
                        </div>
                        <div class="op-question-fields">
                            ${renderQuestionFields(question, index)}
                        </div>
                    </div>
                `);
                $list.append($item);
            });

            // Attach question events
            attachQuestionEvents();
        }

        // Render Question Fields
        function renderQuestionFields(question, index) {
            const questionTypes = [
                { value: 'short_text', label: 'Short Text' },
                { value: 'long_text', label: 'Long Text' },
                { value: 'phone', label: 'Phone' },
                { value: 'email', label: 'Email' },
                { value: 'number', label: 'Number' },
                { value: 'single_choice', label: 'Single Choice' },
                { value: 'multiple_choice', label: 'Multiple Choice' },
                { value: 'dropdown', label: 'Dropdown' }
            ];

            const hasOptions = ['single_choice', 'multiple_choice', 'dropdown'].includes(question.type);

            let optionsHtml = '';
            if (hasOptions) {
                optionsHtml = `
                    <div class="op-field-group">
                        <label>Options</label>
                        <div class="op-options-list" data-question-index="${index}">
                            ${(question.options || []).map((opt, optIndex) => `
                                <div class="op-option-item" data-option-index="${optIndex}">
                                    <input type="text" class="op-option-label" value="${escapeHtml(opt.label)}" placeholder="Label" />
                                    <input type="text" class="op-option-value" value="${escapeHtml(opt.value)}" placeholder="Value" />
                                    <button type="button" class="button button-small op-delete-option">×</button>
                                </div>
                            `).join('')}
                        </div>
                        <button type="button" class="button button-small op-add-option" data-question-index="${index}">Add Option</button>
                    </div>
                `;
            }

            // Next question dropdown
            let nextOptions = '<option value="">Next question in order</option>';
            nextOptions += '<option value="end" ' + (question.next === 'end' ? 'selected' : '') + '>End form</option>';
            config.questions.forEach((q, qIndex) => {
                if (qIndex !== index) {
                    nextOptions += `<option value="${escapeHtml(q.id)}" ${question.next === q.id ? 'selected' : ''}>${escapeHtml(q.label)} (${escapeHtml(q.id)})</option>`;
                }
            });

            return `
                <div class="op-field-group">
                    <label>Question ID</label>
                    <input type="text" class="op-question-id" value="${escapeHtml(question.id)}" />
                    <span class="description">Used for storage and conditions (e.g., full_name, phone)</span>
                </div>
                <div class="op-field-group">
                    <label>Label</label>
                    <input type="text" class="op-question-label" value="${escapeHtml(question.label)}" />
                </div>
                <div class="op-field-group">
                    <label>Type</label>
                    <select class="op-question-type">
                        ${questionTypes.map(t => `<option value="${t.value}" ${question.type === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
                    </select>
                </div>
                <div class="op-field-group">
                    <label>Caption (helper text)</label>
                    <textarea class="op-question-caption" rows="2">${escapeHtml(question.caption || '')}</textarea>
                </div>
                <div class="op-field-group">
                    <label>
                        <input type="checkbox" class="op-question-required" ${question.required ? 'checked' : ''} />
                        Required
                    </label>
                </div>
                ${optionsHtml}
                <div class="op-field-group">
                    <label>Next Question</label>
                    <select class="op-question-next">
                        ${nextOptions}
                    </select>
                </div>
            `;
        }

        // Attach Question Events
        function attachQuestionEvents() {
            // Edit/Toggle
            $('.op-edit-question').off('click').on('click', function() {
                $(this).closest('.op-question-item').find('.op-question-fields').toggleClass('expanded');
            });

            // Move Up
            $('.op-move-up').off('click').on('click', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                if (index > 0) {
                    [config.questions[index], config.questions[index - 1]] = [config.questions[index - 1], config.questions[index]];
                    renderQuestions();
                    saveConfig();
                }
            });

            // Move Down
            $('.op-move-down').off('click').on('click', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                if (index < config.questions.length - 1) {
                    [config.questions[index], config.questions[index + 1]] = [config.questions[index + 1], config.questions[index]];
                    renderQuestions();
                    saveConfig();
                }
            });

            // Delete Question
            $('.op-delete-question').off('click').on('click', function() {
                if (confirm('Are you sure you want to delete this question?')) {
                    const index = parseInt($(this).closest('.op-question-item').data('index'));
                    config.questions.splice(index, 1);
                    renderQuestions();
                    saveConfig();
                }
            });

            // Update field values
            $('.op-question-id').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].id = $(this).val();
                saveConfig();
            });

            $('.op-question-label').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].label = $(this).val();
                $(this).closest('.op-question-item').find('.op-question-header strong').first().html(
                    escapeHtml($(this).val()) + ' <small>(' + escapeHtml(config.questions[index].id) + ')</small>'
                );
                saveConfig();
            });

            $('.op-question-type').off('change').on('change', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].type = $(this).val();
                renderQuestions();
                saveConfig();
            });

            $('.op-question-caption').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].caption = $(this).val();
                saveConfig();
            });

            $('.op-question-required').off('change').on('change', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].required = $(this).is(':checked');
                saveConfig();
            });

            $('.op-question-next').off('change').on('change', function() {
                const index = parseInt($(this).closest('.op-question-item').data('index'));
                config.questions[index].next = $(this).val();
                saveConfig();
            });

            // Options
            $('.op-add-option').off('click').on('click', function() {
                const qIndex = parseInt($(this).data('question-index'));
                if (!config.questions[qIndex].options) {
                    config.questions[qIndex].options = [];
                }
                config.questions[qIndex].options.push({ label: '', value: '' });
                renderQuestions();
                saveConfig();
            });

            $('.op-delete-option').off('click').on('click', function() {
                const $optionItem = $(this).closest('.op-option-item');
                const optIndex = parseInt($optionItem.data('option-index'));
                const qIndex = parseInt($optionItem.closest('.op-options-list').data('question-index'));
                config.questions[qIndex].options.splice(optIndex, 1);
                renderQuestions();
                saveConfig();
            });

            $('.op-option-label').off('input').on('input', function() {
                const $optionItem = $(this).closest('.op-option-item');
                const optIndex = parseInt($optionItem.data('option-index'));
                const qIndex = parseInt($optionItem.closest('.op-options-list').data('question-index'));
                config.questions[qIndex].options[optIndex].label = $(this).val();
                saveConfig();
            });

            $('.op-option-value').off('input').on('input', function() {
                const $optionItem = $(this).closest('.op-option-item');
                const optIndex = parseInt($optionItem.data('option-index'));
                const qIndex = parseInt($optionItem.closest('.op-options-list').data('question-index'));
                config.questions[qIndex].options[optIndex].value = $(this).val();
                saveConfig();
            });
        }

        // Render Segments
        function renderSegments() {
            const $list = $('#op-segments-list');
            $list.empty();

            if (!config.segments) {
                config.segments = [];
            }

            config.segments.forEach((segment, index) => {
                const $item = $(`
                    <div class="op-segment-item" data-index="${index}">
                        <div class="op-segment-header">
                            <strong>${escapeHtml(segment.name)} <small>(${escapeHtml(segment.id)})</small></strong>
                            <div class="op-segment-controls">
                                <button type="button" class="button button-small op-edit-segment">Edit</button>
                                <button type="button" class="button button-small op-delete-segment">Delete</button>
                            </div>
                        </div>
                        <div class="op-segment-fields">
                            ${renderSegmentFields(segment, index)}
                        </div>
                    </div>
                `);
                $list.append($item);
            });

            attachSegmentEvents();
        }

        // Render Segment Fields
        function renderSegmentFields(segment, index) {
            // Conditions
            let conditionsHtml = `
                <div class="op-field-group">
                    <label>Conditions (all must match)</label>
                    <div class="op-conditions-list" data-segment-index="${index}">
                        ${(segment.conditions || []).map((cond, condIndex) => {
                            let questionOptions = '';
                            config.questions.forEach(q => {
                                questionOptions += `<option value="${escapeHtml(q.id)}" ${cond.questionId === q.id ? 'selected' : ''}>${escapeHtml(q.label)} (${escapeHtml(q.id)})</option>`;
                            });

                            return `
                                <div class="op-condition-item" data-condition-index="${condIndex}">
                                    <select class="op-condition-question">
                                        <option value="">Select question</option>
                                        ${questionOptions}
                                    </select>
                                    <select class="op-condition-op">
                                        <option value="equals" ${cond.op === 'equals' ? 'selected' : ''}>equals</option>
                                        <option value="not_equals" ${cond.op === 'not_equals' ? 'selected' : ''}>not equals</option>
                                    </select>
                                    <input type="text" class="op-condition-value" value="${escapeHtml(cond.value)}" placeholder="Value" />
                                    <button type="button" class="button button-small op-delete-condition">×</button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <button type="button" class="button button-small op-add-condition" data-segment-index="${index}">Add Condition</button>
                </div>
            `;

            // Behavior fields
            let behaviorFields = '';
            if (segment.behavior === 'thankyou') {
                behaviorFields = `
                    <div class="op-field-group">
                        <label>Thank You Title</label>
                        <input type="text" class="op-segment-cta-title" value="${escapeHtml(segment.ctaTitle || '')}" />
                    </div>
                    <div class="op-field-group">
                        <label>Thank You Description</label>
                        <textarea class="op-segment-cta-desc" rows="3">${escapeHtml(segment.ctaDesc || '')}</textarea>
                    </div>
                    <div class="op-field-group">
                        <label>CTA Button Label</label>
                        <input type="text" class="op-segment-cta-btn-label" value="${escapeHtml(segment.ctaBtnLabel || '')}" />
                    </div>
                    <div class="op-field-group">
                        <label>CTA Button URL</label>
                        <input type="text" class="op-segment-cta-btn-url" value="${escapeHtml(segment.ctaBtnUrl || '')}" />
                    </div>
                `;
            } else if (segment.behavior === 'redirect') {
                behaviorFields = `
                    <div class="op-field-group">
                        <label>Redirect URL</label>
                        <input type="text" class="op-segment-redirect-url" value="${escapeHtml(segment.redirectUrl || '')}" />
                    </div>
                `;
            }

            return `
                <div class="op-field-group">
                    <label>Segment ID</label>
                    <input type="text" class="op-segment-id" value="${escapeHtml(segment.id)}" />
                </div>
                <div class="op-field-group">
                    <label>Name</label>
                    <input type="text" class="op-segment-name" value="${escapeHtml(segment.name)}" />
                </div>
                ${conditionsHtml}
                <div class="op-field-group">
                    <label>Behavior</label>
                    <select class="op-segment-behavior">
                        <option value="thankyou" ${segment.behavior === 'thankyou' ? 'selected' : ''}>Thank You Screen</option>
                        <option value="redirect" ${segment.behavior === 'redirect' ? 'selected' : ''}>Redirect</option>
                    </select>
                </div>
                ${behaviorFields}
            `;
        }

        // Attach Segment Events
        function attachSegmentEvents() {
            $('.op-edit-segment').off('click').on('click', function() {
                $(this).closest('.op-segment-item').find('.op-segment-fields').toggleClass('expanded');
            });

            $('.op-delete-segment').off('click').on('click', function() {
                if (confirm('Are you sure you want to delete this segment?')) {
                    const index = parseInt($(this).closest('.op-segment-item').data('index'));
                    config.segments.splice(index, 1);
                    renderSegments();
                    saveConfig();
                }
            });

            $('.op-segment-id').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-segment-item').data('index'));
                config.segments[index].id = $(this).val();
                saveConfig();
            });

            $('.op-segment-name').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-segment-item').data('index'));
                config.segments[index].name = $(this).val();
                $(this).closest('.op-segment-item').find('.op-segment-header strong').first().html(
                    escapeHtml($(this).val()) + ' <small>(' + escapeHtml(config.segments[index].id) + ')</small>'
                );
                saveConfig();
            });

            $('.op-segment-behavior').off('change').on('change', function() {
                const index = parseInt($(this).closest('.op-segment-item').data('index'));
                config.segments[index].behavior = $(this).val();
                renderSegments();
                saveConfig();
            });

            // Behavior-specific fields
            $('.op-segment-cta-title, .op-segment-cta-desc, .op-segment-cta-btn-label, .op-segment-cta-btn-url, .op-segment-redirect-url').off('input').on('input', function() {
                const index = parseInt($(this).closest('.op-segment-item').data('index'));
                const field = $(this).attr('class').replace('op-segment-', '').replace(/-/g, '_');

                const fieldMap = {
                    'cta_title': 'ctaTitle',
                    'cta_desc': 'ctaDesc',
                    'cta_btn_label': 'ctaBtnLabel',
                    'cta_btn_url': 'ctaBtnUrl',
                    'redirect_url': 'redirectUrl'
                };

                config.segments[index][fieldMap[field]] = $(this).val();
                saveConfig();
            });

            // Conditions
            $('.op-add-condition').off('click').on('click', function() {
                const sIndex = parseInt($(this).data('segment-index'));
                if (!config.segments[sIndex].conditions) {
                    config.segments[sIndex].conditions = [];
                }
                config.segments[sIndex].conditions.push({ questionId: '', op: 'equals', value: '' });
                renderSegments();
                saveConfig();
            });

            $('.op-delete-condition').off('click').on('click', function() {
                const $condItem = $(this).closest('.op-condition-item');
                const condIndex = parseInt($condItem.data('condition-index'));
                const sIndex = parseInt($condItem.closest('.op-conditions-list').data('segment-index'));
                config.segments[sIndex].conditions.splice(condIndex, 1);
                renderSegments();
                saveConfig();
            });

            $('.op-condition-question').off('change').on('change', function() {
                const $condItem = $(this).closest('.op-condition-item');
                const condIndex = parseInt($condItem.data('condition-index'));
                const sIndex = parseInt($condItem.closest('.op-conditions-list').data('segment-index'));
                config.segments[sIndex].conditions[condIndex].questionId = $(this).val();
                saveConfig();
            });

            $('.op-condition-op').off('change').on('change', function() {
                const $condItem = $(this).closest('.op-condition-item');
                const condIndex = parseInt($condItem.data('condition-index'));
                const sIndex = parseInt($condItem.closest('.op-conditions-list').data('segment-index'));
                config.segments[sIndex].conditions[condIndex].op = $(this).val();
                saveConfig();
            });

            $('.op-condition-value').off('input').on('input', function() {
                const $condItem = $(this).closest('.op-condition-item');
                const condIndex = parseInt($condItem.data('condition-index'));
                const sIndex = parseInt($condItem.closest('.op-conditions-list').data('segment-index'));
                config.segments[sIndex].conditions[condIndex].value = $(this).val();
                saveConfig();
            });
        }

        // Save Config
        function saveConfig() {
            $configInput.val(JSON.stringify(config));
        }

        // Utility: Escape HTML
        function escapeHtml(text) {
            if (text === null || text === undefined) return '';
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return String(text).replace(/[&<>"']/g, m => map[m]);
        }
    });

})(jQuery);
